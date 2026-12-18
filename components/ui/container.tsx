import { cn } from '@/lib/utils'

export function Container({
  className,
  children,
  size = 'default',
}: {
  className?: string
  children: React.ReactNode
  size?: 'narrow' | 'default' | 'wide'
}) {
  const widths = {
    narrow: 'max-w-3xl',
    default: 'max-w-5xl',
    wide: 'max-w-6xl',
  } as const

  return (
    <div
      className={cn(
        'mx-auto w-full px-4 sm:px-6',
        widths[size],
        className,
      )}
    >
      {children}
    </div>
  )
}
