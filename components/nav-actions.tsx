'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { IconMenu2, IconX } from '@tabler/icons-react'
import LogoutButton from '@/components/logout-button'
import { buttonClass } from '@/components/ui/button'
import { cn } from '@/lib/utils'

type Item = { href: string; label: string }

export default function NavActions({ loggedIn }: { loggedIn: boolean }) {
  const pathname = usePathname() ?? ''
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const links: Item[] = [{ href: '/courses', label: 'Курсы' }]
  links.push(
    loggedIn
      ? { href: '/dashboard', label: 'Кабинет' }
      : { href: '/login', label: 'Войти' },
  )

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(`${href}/`)

  return (
    <div className="ml-auto flex items-center gap-1">
      <nav
        aria-label="Основная навигация"
        className="hidden items-center gap-1 sm:flex"
      >
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            aria-current={isActive(link.href) ? 'page' : undefined}
            className={cn(
              'rounded-md px-2.5 py-1.5 text-sm transition-colors',
              isActive(link.href)
                ? 'bg-surface-2 text-fg'
                : 'text-muted hover:bg-surface-2/70 hover:text-fg',
            )}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="hidden items-center gap-1 sm:flex">
        {loggedIn ? (
          <LogoutButton />
        ) : (
          <Link href="/register" className={buttonClass({ size: 'sm' })}>
            Начать
          </Link>
        )}
      </div>

      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-controls="mobile-nav"
        aria-label={open ? 'Закрыть меню' : 'Открыть меню'}
        className="-mr-1 grid size-11 place-items-center rounded-lg text-muted transition-colors hover:bg-surface-2 hover:text-fg sm:hidden"
      >
        {open ? (
          <IconX size={20} stroke={1.8} aria-hidden suppressHydrationWarning />
        ) : (
          <IconMenu2 size={20} stroke={1.8} aria-hidden suppressHydrationWarning />
        )}
      </button>

      {open && (
        <>
          <div
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-0 top-14 z-30 sm:hidden"
          />
          <div
            id="mobile-nav"
            className="animate-fade fixed inset-x-0 top-14 z-40 border-b border-line bg-surface px-4 py-2 shadow-2xl shadow-black/50 sm:hidden"
          >
          <nav aria-label="Мобильная навигация" className="flex flex-col">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  'rounded-lg px-3 py-3 text-[15px] transition-colors',
                  isActive(link.href)
                    ? 'bg-surface-2 text-fg'
                    : 'text-muted hover:bg-surface-2/70 hover:text-fg',
                )}
              >
                {link.label}
              </Link>
            ))}
            {loggedIn ? (
              <div className="mt-1 border-t border-line pt-1">
                <LogoutButton size="menu" />
              </div>
            ) : (
              <Link
                href="/register"
                onClick={() => setOpen(false)}
                className={buttonClass({
                  size: 'md',
                  className: 'mt-2 w-full',
                })}
              >
                Начать бесплатно
              </Link>
            )}
            </nav>
          </div>
        </>
      )}
    </div>
  )
}
