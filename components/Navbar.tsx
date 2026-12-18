import Link from 'next/link'
import { auth } from '@/auth'
import NavActions from '@/components/nav-actions'

export default async function Navbar() {
  const session = await auth()

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
      <div className="relative mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href="/"
          aria-label="PolitaevJS — на главную"
          className="group flex items-center gap-2.5 rounded-md"
        >
          <span
            aria-hidden
            className="size-2.5 rounded-[2px] bg-accent shadow-[0_0_10px_rgba(74,222,128,0.55)] transition-shadow group-hover:shadow-[0_0_16px_rgba(74,222,128,0.8)]"
          />
          <span className="text-[15px] font-semibold tracking-tight text-fg">
            PolitaevJS
          </span>
        </Link>

        <NavActions loggedIn={Boolean(session?.user)} />
      </div>
    </header>
  )
}
