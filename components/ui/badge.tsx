import { cn } from '@/lib/utils'

export function Badge({
  children,
  className,
  variant = 'accent',
}: {
  children: React.ReactNode
  className?: string
  variant?: 'accent' | 'neutral'
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase',
        variant === 'accent' &&
          'border border-accent-line/70 bg-accent-soft text-accent',
        variant === 'neutral' &&
          'border border-line bg-surface-2 text-muted',
        className,
      )}
    >
      {children}
    </span>
  )
}
