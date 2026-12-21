'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { IconArrowUp, IconMessage2, IconX } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

type Source = {
  courseId: number
  courseTitle: string
  lessonId: number
  lessonTitle: string
}

type Message = { role: 'user' | 'bot'; text: string; sources?: Source[] }

function readSources(header: string | null): Source[] {
  if (!header) return []
  try {
    const data = JSON.parse(decodeURIComponent(header))
    if (!Array.isArray(data)) return []
    return data.filter((source) =>
      Number.isInteger(source?.courseId) &&
      Number.isInteger(source.lessonId) &&
      typeof source.courseTitle === 'string' &&
      typeof source.lessonTitle === 'string'
    )
  } catch {
    return []
  }
}

const MAX_LENGTH = 300

export default function ChatWidget({ courseId }: { courseId: string }) {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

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
    setMessages((m) => [...m, { role: 'user', text: question }])
    setInput('')
    setLoading(true)
    setMessages((m) => [...m, { role: 'bot', text: '' }])

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        body: JSON.stringify({ question, courseId }),
      })

      if ([400, 401, 429].includes(res.status)) {
        const msg = await res.text()
        setMessages((m) => {
          const copy = [...m]
          copy[copy.length - 1] = { role: 'bot', text: msg }
          return copy
        })
        return
      }

      if (!res.ok) {
        throw new Error('Сервер ответил ошибкой')
      }

      const sources = readSources(res.headers.get('X-Sources'))
      const reader = res.body!.getReader()
      const decoder = new TextDecoder()
      while (true) {
        const { done, value } = await reader.read()
        const chunk = decoder.decode(value, { stream: !done })
        if (done && !chunk && !sources.length) break
        setMessages((m) => {
          const copy = [...m]
          const last = copy[copy.length - 1]
          const text = last.text + chunk
          const showSources = done && sources.length > 0 &&
            !/нет прямого ответа|Ассистент сейчас (перегружен|недоступен)/i.test(text)
          copy[copy.length - 1] = { ...last, text, sources: showSources ? sources : undefined }
          return copy
        })
        if (done) break
      }
    } catch {
      setMessages((m) => {
        const copy = [...m]
        copy[copy.length - 1] = {
          role: 'bot',
          text: 'Что-то пошло не так, попробуйте еще раз',
        }
        return copy
      })
    } finally {
      setLoading(false)
    }
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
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
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Закрыть чат"
          className="grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg"
        >
          <IconX size={16} stroke={2} suppressHydrationWarning />
        </button>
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
              {message.text}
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
