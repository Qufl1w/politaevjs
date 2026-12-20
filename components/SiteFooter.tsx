import Link from 'next/link'
import { Container } from '@/components/ui/container'

export default function SiteFooter({
  right,
}: {
  right?: { href: string; label: string }
}) {
  return (
    <footer className="mt-auto border-t border-line">
      <Container className="flex flex-col items-center gap-1.5 py-4 sm:grid sm:grid-cols-[1fr_auto_1fr] sm:items-center sm:gap-4">
        <span aria-hidden className="hidden sm:block" />

        <span className="text-sm whitespace-nowrap text-faint">
          PolitaevJS © {new Date().getFullYear()}
        </span>

        {right ? (
          <div className="sm:justify-self-end">
            <Link
              href={right.href}
              className="text-sm whitespace-nowrap text-muted transition-colors hover:text-accent"
            >
              {right.label} →
            </Link>
          </div>
        ) : (
          <span aria-hidden className="hidden sm:block" />
        )}
      </Container>
    </footer>
  )
}
