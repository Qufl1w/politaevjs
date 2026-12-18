import Link from 'next/link'
import { Container } from '@/components/ui/container'

export default function SiteFooter({
  right,
}: {
  right?: { href: string; label: string }
}) {
  return (
    <footer className="mt-auto border-t border-line">
      <Container className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 py-4">
        <span aria-hidden />
        <span className="text-sm text-faint">
          PolitaevJS © {new Date().getFullYear()}
        </span>
        <div className="justify-self-end">
          {right && (
            <Link
              href={right.href}
              className="text-sm text-muted transition-colors hover:text-accent"
            >
              {right.label} →
            </Link>
          )}
        </div>
      </Container>
    </footer>
  )
}
