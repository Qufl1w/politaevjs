import Link from 'next/link'
import { Container } from '@/components/ui/container'

export default function SiteFooter({
  right,
}: {
  right?: { href: string; label: string }
}) {
  return (
    <footer className="mt-auto border-t border-line">
      <Container className="flex items-center justify-between gap-4 py-4">
        <span className="text-[13px] text-faint">
          PolitaevJS © {new Date().getFullYear()}
        </span>
        {right ? (
          <Link
            href={right.href}
            className="text-[13px] text-muted transition-colors hover:text-accent"
          >
            {right.label} →
          </Link>
        ) : (
          <span className="text-[13px] text-faint">Сделано для JS-разработчиков</span>
        )}
      </Container>
    </footer>
  )
}
