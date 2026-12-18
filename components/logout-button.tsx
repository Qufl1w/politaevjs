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
        size === 'menu' && 'w-full px-3 py-2.5 text-left text-[15px]',
        className,
      )}
    >
      {pending ? 'Выходим…' : 'Выйти'}
    </button>
  )
}
