import { Container } from '@/components/ui/container'

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-line">
      <Container className="flex items-center justify-center py-4">
        <span className="text-sm whitespace-nowrap text-faint">
          PolitaevJS © {new Date().getFullYear()}
        </span>
      </Container>
    </footer>
  )
}
