'use client'

import { useEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { IconMaximize, IconMinimize, IconMessagePlus, IconX } from '@tabler/icons-react'
import { cn } from '@/lib/utils'

type Frame = { left: number; top: number; width: number; height: number }
const storageKey = 'chat-window'
const desktopQuery = '(min-width: 640px) and (pointer: fine) and (hover: hover)'
const handles = {
  n: 'inset-x-4 top-0 h-1.5 cursor-ns-resize',
  s: 'inset-x-4 bottom-0 h-1.5 cursor-ns-resize',
  w: 'inset-y-4 left-0 w-1.5 cursor-ew-resize',
  e: 'inset-y-4 right-0 w-1.5 cursor-ew-resize',
  nw: 'top-0 left-0 size-4 cursor-nwse-resize',
  ne: 'top-0 right-0 size-4 cursor-nesw-resize',
  sw: 'bottom-0 left-0 size-4 cursor-nesw-resize',
  se: 'bottom-0 right-0 size-4 cursor-nwse-resize',
}

function viewport() {
  return {
    width: document.documentElement.clientWidth,
    height: window.innerHeight,
    desktop: window.matchMedia(desktopQuery).matches,
  }
}

function readFrame(): Frame | null {
  try {
    const frame = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    if (frame && [frame.left, frame.top, frame.width, frame.height].every(Number.isFinite)) {
      return frame
    }
  } catch {
    // Размер по умолчанию подходит и без доступа к хранилищу.
  }
  return null
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

function fit(frame: Frame, screen: ReturnType<typeof viewport>): Frame {
  const width = clamp(frame.width, 340, screen.width)
  const height = clamp(frame.height, 280, screen.height)
  return {
    width, height,
    left: clamp(frame.left, 0, screen.width - width),
    top: clamp(frame.top, 0, screen.height - height),
  }
}

type Props = {
  children: ReactNode
  loading: boolean
  onNew: () => void
  onClose: () => void
}

// Монтируется только после открытия чата в браузере.
export default function ChatWindow({ children, loading, onNew, onClose }: Props) {
  const [screen, setScreen] = useState(viewport)
  const [saved, setSaved] = useState(readFrame)
  const [expanded, setExpanded] = useState(false)
  const gesture = useRef<{
    id: number; x: number; y: number; edge: string; start: Frame; latest: Frame
  } | null>(null)

  useEffect(() => {
    const media = window.matchMedia(desktopQuery)
    function update() {
      gesture.current = null
      setScreen(viewport())
    }
    window.addEventListener('resize', update)
    media.addEventListener('change', update)
    return () => {
      window.removeEventListener('resize', update)
      media.removeEventListener('change', update)
    }
  }, [])

  const frame = fit(saved ?? {
    left: screen.width - 404, top: screen.height - 544, width: 380, height: 520,
  }, screen)
  const movable = screen.desktop && !expanded

  function remember(value: Frame | null) {
    try {
      if (value) localStorage.setItem(storageKey, JSON.stringify(value))
      else localStorage.removeItem(storageKey)
    } catch {
      // Положение сохранится до закрытия окна.
    }
  }

  function begin(event: PointerEvent<HTMLDivElement>) {
    if (!movable || event.button !== 0 || !event.isPrimary || event.pointerType === 'touch') return
    if ((event.target as Element).closest('button')) return
    const edge = event.currentTarget.dataset.edge ?? ''
    event.currentTarget.setPointerCapture(event.pointerId)
    gesture.current = {
      id: event.pointerId, x: event.clientX, y: event.clientY, edge, start: frame, latest: frame,
    }
  }

  function move(event: PointerEvent) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    const { start, edge } = drag
    const dx = event.clientX - drag.x
    const dy = event.clientY - drag.y
    let { left, top } = start
    let right = left + start.width
    let bottom = top + start.height
    if (edge.includes('w')) left = clamp(left + dx, 0, right - 340)
    if (edge.includes('n')) top = clamp(top + dy, 0, Math.max(0, bottom - 280))
    if (edge.includes('e')) right = clamp(right + dx, left + 340, screen.width)
    if (edge.includes('s')) bottom = clamp(bottom + dy, top + 280, screen.height)
    drag.latest = edge
      ? { left, top, width: right - left, height: bottom - top }
      : fit({ ...start, left: left + dx, top: top + dy }, screen)
    setSaved(drag.latest)
  }

  function finish(event: PointerEvent) {
    const drag = gesture.current
    if (!drag || drag.id !== event.pointerId) return
    gesture.current = null
    if (drag.latest !== drag.start) remember(drag.latest)
  }

  const toggleLabel = expanded ? 'Вернуть размер окна' : 'Развернуть чат'
  const button = 'grid size-7 place-items-center rounded-md text-muted transition-colors hover:bg-surface-2 hover:text-fg'
  return createPortal(
    <div
      role="dialog"
      aria-label="ИИ-ассистент по материалам курса"
      onPointerMove={move}
      onLostPointerCapture={finish}
      style={movable ? frame : undefined}
      className={cn(
        'animate-rise fixed z-50 flex flex-col overflow-hidden border border-line bg-surface shadow-2xl shadow-black/60',
        screen.desktop && expanded ? 'inset-0' : 'rounded-2xl',
        !screen.desktop && 'inset-x-3 top-16 bottom-3',
      )}
    >
      <div
        className={cn('flex shrink-0 items-start justify-between gap-2 border-b border-line px-4 py-3', movable && 'cursor-grab select-none active:cursor-grabbing')}
        title={screen.desktop ? 'Двойной щелчок — сбросить размер и положение' : undefined}
        onPointerDown={begin}
        onDoubleClick={(event) => {
          if (!screen.desktop || (event.target as Element).closest('button')) return
          setExpanded(false)
          setSaved(null)
          remember(null)
        }}
      >
        <div className="flex items-center gap-2.5">
          <span aria-hidden className="mt-1 size-2 shrink-0 rounded-full bg-accent shadow-[0_0_8px_rgba(74,222,128,0.7)]" />
          <div>
            <p className="text-sm font-medium text-fg">ИИ Ассистент</p>
            <p className="text-xs text-faint">отвечает по материалам курса</p>
          </div>
        </div>
        <div className="flex shrink-0 gap-1">
          <button type="button" onClick={onNew} disabled={loading} aria-label="Новый чат" title="Новый чат"
            className={cn(button, 'disabled:cursor-not-allowed disabled:opacity-40')}>
            <IconMessagePlus size={16} aria-hidden suppressHydrationWarning />
          </button>
          {screen.desktop && (
            <button type="button" className={button} aria-label={toggleLabel} title={toggleLabel}
              onClick={() => setExpanded(!expanded)}>
              {expanded ? <IconMinimize size={16} aria-hidden /> : <IconMaximize size={16} aria-hidden />}
            </button>
          )}
          <button type="button" onClick={onClose} aria-label="Закрыть чат" title="Закрыть чат" className={button}>
            <IconX size={16} aria-hidden suppressHydrationWarning />
          </button>
        </div>
      </div>
      {children}
      {movable && Object.entries(handles).map(([edge, classes]) => (
        <div key={edge} data-edge={edge} aria-hidden className={cn('absolute', classes)} onPointerDown={begin}>
          {edge === 'se' && (
            <svg width="12" height="12" className="text-muted" aria-hidden>
              <path d="M2 10L10 2M7 10L10 7" stroke="currentColor" />
            </svg>
          )}
        </div>
      ))}
    </div>,
    document.body,
  )
}
