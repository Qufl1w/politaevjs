import { cn } from '@/lib/utils'

const inputBase =
  'w-full rounded-lg border border-line-strong bg-canvas px-3.5 py-2.5 text-[15px] text-fg ' +
  'placeholder:text-faint transition-colors duration-150 ' +
  'hover:border-line-strong/80 focus:border-accent/60 focus:ring-4 focus:ring-accent/10 focus:outline-none'

export function Field({
  id,
  label,
  hint,
  className,
  ...props
}: {
  id: string
  label: string
  hint?: string
  className?: string
} & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className="text-[13px] font-medium text-muted">
        {label}
      </label>
      <input id={id} className={inputBase} {...props} />
      {hint && (
        <span id={`${id}-hint`} className="text-xs text-faint">
          {hint}
        </span>
      )}
    </div>
  )
}
