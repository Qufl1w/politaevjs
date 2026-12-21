'use client'

import { useState } from 'react'
import { signOut } from 'next-auth/react'
import { cn } from '@/lib/utils'

export default function LogoutButton({
  size = 'sm',
  className,
}: {
  size?: 'sm' | 'menu'
  className?: string
}) {
  const [pending, setPending] = useState(false)

  const handleLogout = async () => {
    if (pending) return
    setPending(true)
    window.dispatchEvent(new Event('chat:logout'))
    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i)
        if (key?.startsWith('chat:')) localStorage.removeItem(key)
      }
    } catch {
      // Недоступное хранилище не должно блокировать выход.
    }
    await signOut({ callbackUrl: '/' })
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={pending}
      className={cn(
        'rounded-md text-muted transition-colors hover:bg-surface-2/70 hover:text-fg disabled:pointer-events-none disabled:opacity-60',
        size === 'sm' && 'px-2.5 py-1.5 text-sm',
        size === 'menu' && 'w-full px-3 py-3 text-left text-[15px]',
        className,
      )}
    >
      {pending ? 'Выходим…' : 'Выйти'}
    </button>
  )
}
