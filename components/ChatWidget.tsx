'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { IconArrowUp, IconMessage2, IconMessagePlus, IconX } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

type Source = {
  courseId: number
  courseTitle: string
  lessonId: number
  lessonTitle: string
}

type Message = {
  role: 'user' | 'bot'
  text: string
  sources?: Source[]
  excludeFromHistory?: boolean
}

function isSource(source: Source) {
  return Number.isInteger(source?.courseId) &&
    Number.isInteger(source.lessonId) &&
    typeof source.courseTitle === 'string' &&
    typeof source.lessonTitle === 'string'
}

function isMessage(message: Message) {
  return (message?.role === 'user' || message?.role === 'bot') &&
    typeof message.text === 'string' && !!message.text.trim() &&
    (message.excludeFromHistory === undefined || typeof message.excludeFromHistory === 'boolean') &&
    (message.sources === undefined || (Array.isArray(message.sources) && message.sources.every(isSource)))
}

function readSources(header: string | null): Source[] {
  if (!header) return []
  try {
    const data = JSON.parse(decodeURIComponent(header))
    if (!Array.isArray(data)) return []
    return data.filter(isSource)
  } catch {
    return []
  }
}

function BotText({ text }: { text: string }) {
  // Пока ответ стримится, последний блок кода может быть ещё открыт.
  return text.split(/^[ \t]*```[ \t]*[\w+#.-]*[ \t]*(?:\r?\n|$)/m).map((part, index) => {
    if (index % 2 === 1) {
      if (!part) return null
      return (
        <pre key={index} className="my-2 overflow-x-auto rounded-lg bg-canvas p-2.5 text-xs leading-relaxed whitespace-pre">
          <code>{part.trimEnd()}</code>
        </pre>
      )
    }

    return part.trimEnd().split(/`([^`\r\n]+)`/).map((piece, i) =>
      i % 2 === 1
        ? <code key={i} className="rounded bg-canvas px-1 text-[0.9em] text-fg">{piece}</code>
        : piece
    )
  })
}

const MAX_LENGTH = 300
const MAX_MESSAGES = 20
const CHAT_TTL = 24 * 60 * 60 * 1000

function removeChat(key: string) {
  try {
    localStorage.removeItem(key)
  } catch {
    // Чат работает и без доступа к хранилищу.
  }
}

export default function ChatWidget({ courseId }: { courseId: string }) {
  return <CourseChat key={courseId} courseId={courseId} />
}

function CourseChat({ courseId }: { courseId: string }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const startedAt = useRef(0)
  const expiryTimer = useRef<number | undefined>(undefined)
  const restored = useRef<Message[] | null>(null)
  const request = useRef<AbortController | null>(null)
  const key = `chat:${courseId}`

  const reset = useCallback(() => {
    window.clearTimeout(expiryTimer.current)
    request.current?.abort()
    restored.current = null
    startedAt.current = 0
    setLoading(false)
    setMessages([])
    setInput('')
  }, [])

  const expireChat = useCallback(() => {
    reset()
    removeChat(key)
  }, [key, reset])

  const startChat = useCallback((timestamp: number) => {
    startedAt.current = timestamp
    expiryTimer.current = window.setTimeout(expireChat, timestamp + CHAT_TTL - Date.now())
  }, [expireChat])

  useEffect(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) {
        const saved = JSON.parse(raw)
        // У старых чатов известно только время последнего сохранения.
        const timestamp = saved.startedAt ?? saved.updatedAt
        const age = Date.now() - timestamp
        if (Number.isFinite(timestamp) && age >= 0 && age < CHAT_TTL &&
            Array.isArray(saved.messages) && saved.messages.every(isMessage)) {
          startChat(timestamp)
          restored.current = saved.messages.slice(-MAX_MESSAGES)
        } else {
          removeChat(key)
        }
      }
    } catch {
      removeChat(key)
    }

    function onStorage(event: StorageEvent) {
      if ((event.key === key || event.key === null) && event.newValue === null) reset()
    }
    window.addEventListener('chat:logout', reset)
    window.addEventListener('storage', onStorage)
    return () => {
      window.clearTimeout(expiryTimer.current)
      request.current?.abort()
      window.removeEventListener('chat:logout', reset)
      window.removeEventListener('storage', onStorage)
    }
  }, [key, reset, startChat])

  function openChat() {
    if (startedAt.current && Date.now() - startedAt.current >= CHAT_TTL) {
      newChat()
    } else if (restored.current) {
      setMessages(restored.current)
      restored.current = null
    }
    setOpen(true)
  }

  function newChat() {
    expireChat()
    inputRef.current?.focus()
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, open])

  // при открытии — фокус в поле, Esc закрывает
  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  async function send() {
    if (!input.trim() || loading) return
    const question = input.trim()
    let previous = messages
    if (startedAt.current && Date.now() - startedAt.current >= CHAT_TTL) {
      newChat()
      previous = []
    }
    if (!startedAt.current) startChat(Date.now())
    // Отказ или ошибка не должны вытеснять из истории последнюю успешную пару.
    const history = previous.flatMap((message, index) => {
      const answer = previous[index + 1]
      if (message.role !== 'user' || answer?.role !== 'bot' ||
          message.excludeFromHistory || answer.excludeFromHistory ||
          !message.text.trim() || !answer.text.trim()) return []
      return [
        { role: 'user', content: message.text },
        { role: 'assistant', content: answer.text },
      ]
    }).slice(-4)
    const controller = new AbortController()
    request.current = controller
    const prefix: Message[] = [...previous.slice(2 - MAX_MESSAGES), { role: 'user', text: question }]
    let reply: Message = { role: 'bot', text: '', excludeFromHistory: true }
    setMessages([...prefix, reply])
    setInput('')
    setLoading(true)

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        signal: controller.signal,
        body: JSON.stringify({ question, courseId, history: history.length ? history : undefined }),
      })

      if ([400, 401, 429].includes(res.status)) {
        reply = { role: 'bot', text: await res.text(), excludeFromHistory: true }
        return
      }

      if (!res.ok) {
        throw new Error('Сервер ответил ошибкой')
      }

      const sources = readSources(res.headers.get('X-Sources'))
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      let text = ''
      while (true) {
        const { done, value } = await reader.read()
        text += decoder.decode(value, { stream: !done })
        if (done) break
        if (controller.signal.aborted) return
        setMessages([...prefix, { role: 'bot', text }])
      }
      if (!text.trim()) throw new Error('Пустой ответ')
      const excluded = /нет прямого ответа|Ассистент сейчас (перегружен|недоступен)/i.test(text)
      reply = {
        role: 'bot',
        text,
        excludeFromHistory: excluded,
        sources: !excluded && sources.length ? sources : undefined,
      }
    } catch {
      reply = { role: 'bot', text: 'Что-то пошло не так, попробуйте еще раз', excludeFromHistory: true }
    } finally {
      if (!controller.signal.aborted) {
        request.current = null
        const completed = [...prefix, reply]
        setMessages(completed)
        setLoading(false)
        try {
          localStorage.setItem(key, JSON.stringify({ startedAt: startedAt.current, messages: completed }))
        } catch {
          // При переполнении хранилища оставляем историю в памяти вкладки.
        }
      }
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={openChat}
        className="flex w-full items-center justify-center gap-2 rounded-lg border border-accent-line px-4 py-2.5 text-sm font-medium text-accent transition-colors hover:border-accent/40 hover:bg-accent-soft focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
      >
        <IconMessage2 size={18} stroke={1.8} aria-hidden suppressHydrationWarning />
        Задать вопрос ИИ
      </button>
    )
  }

  return (
    <div
      role="dialog"
      aria-label="ИИ-ассистент по материалам курса"
      className="animate-rise fixed inset-x-3 top-16 bottom-3 z-50 flex flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-2xl shadow-black/60 sm:inset-auto sm:right-6 sm:bottom-6 sm:h-[520px] sm:w-[380px]"
    >
      <div className="flex items-start justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span
            aria-hidden
            className="mt-1 size-2 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgba(74,222,128,0.7)]"
          />
          <div>
            <p className="text-sm font-medium text-fg">ИИ Ассистент</p>
            <p className="text-xs text-faint">отвечает по материалам курса</p>
          </div>
        </div>
        <div className="flex gap-1">
          <button
            type="button"
            onClick={newChat}
            disabled={loading}
            aria-label="Новый чат"
            title="Новый чат"
            className="grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
          >
            <IconMessagePlus size={16} stroke={2} aria-hidden suppressHydrationWarning />
          </button>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Закрыть чат"
            className="grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg"
          >
            <IconX size={16} stroke={2} suppressHydrationWarning />
          </button>
        </div>
      </div>

      <div
        role="log"
        aria-live={loading ? 'off' : 'polite'}
        className="chat-scroll flex flex-1 flex-col gap-2.5 overflow-y-auto px-3 py-3"
      >
        {messages.length === 0 && (
          <p className="mt-6 px-2 text-center text-sm leading-relaxed text-faint">
            Спросите что угодно из материалов курса — ассистент ответит только по
            ним и не будет выдумывать.
          </p>
        )}

        {messages.map((message, index) => {
          const isUser = message.role === 'user'
          const isEmpty = !message.text

          if (!isUser && isEmpty) {
            return (
              <div
                key={index}
                role="status"
                aria-label="Ассистент печатает"
                className="flex items-center gap-1 self-start rounded-xl bg-surface-2 px-3 py-2.5"
              >
                {[0, 1, 2].map((dot) => (
                  <span
                    key={dot}
                    className="typing-dot size-1.5 rounded-full bg-muted"
                    style={{ animationDelay: `${dot * 0.15}s` }}
                  />
                ))}
              </div>
            )
          }

          return (
            <div
              key={index}
              className={cn(
                'animate-rise max-w-[85%] rounded-xl px-3 py-2 text-sm leading-relaxed whitespace-pre-wrap',
                isUser
                  ? 'self-end rounded-br-md bg-accent text-accent-fg'
                  : 'self-start rounded-bl-md bg-surface-2 text-fg-soft',
              )}
            >
              {isUser ? message.text : <BotText text={message.text} />}
              {!isUser && message.sources && (
                <div className="mt-2 space-y-1 border-t border-line pt-2 text-xs whitespace-normal">
                  <p className="font-medium text-muted">Источники</p>
                  {message.sources.map((source) => (
                    <Link
                      key={source.lessonId}
                      href={`/courses/${source.courseId}/lessons/${source.lessonId}`}
                      className="block text-accent underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-accent"
                    >
                      {source.courseTitle} — {source.lessonTitle}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )
        })}
        <div ref={messagesEndRef} />
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault()
          send()
        }}
        className="flex items-center gap-2 border-t border-line p-2.5"
      >
        <div className="relative flex-1">
          <input
            ref={inputRef}
            value={input}
            maxLength={MAX_LENGTH}
            onChange={(event) => setInput(event.target.value)}
            placeholder="Задать вопрос…"
            aria-label="Вопрос к ИИ-ассистенту"
            className="w-full rounded-lg border border-line-strong bg-canvas py-2 pr-12 pl-3 text-sm text-fg-soft placeholder:text-faint transition-colors focus:border-accent/50 focus:ring-4 focus:ring-accent/10 focus:outline-none"
          />
          {input.length > MAX_LENGTH - 60 && (
            <span
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs tabular-nums text-faint"
            >
              {MAX_LENGTH - input.length}
            </span>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Отправить вопрос"
          className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-fg transition-[filter] hover:brightness-110 disabled:pointer-events-none disabled:opacity-40"
        >
          <IconArrowUp size={18} stroke={2.2} suppressHydrationWarning />
        </button>
      </form>
    </div>
  )
}
