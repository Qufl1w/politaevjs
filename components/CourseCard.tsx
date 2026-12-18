import Link from 'next/link'
import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import { getCourseTag } from '@/lib/courses'

export type CourseCardData = {
  id: number
  title: string
  description: string | null
  lessonCount: number
}

export default function CourseCard({
  course,
  variant = 'full',
}: {
  course: CourseCardData
  variant?: 'full' | 'compact'
}) {
  return (
    <Link
      href={`/courses/${course.id}`}
      className={cn(
        'group relative flex h-full flex-col gap-4 rounded-2xl border border-line bg-surface p-5',
        'transition duration-200 hover:border-accent-line hover:bg-surface-2',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent',
        'motion-safe:hover:-translate-y-0.5',
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <span
          aria-hidden
          className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center rounded-lg border border-accent-line/60 bg-accent-soft px-2.5 text-xs font-semibold tracking-wide text-accent uppercase"
        >
          {getCourseTag(course.id)}
        </span>
        <Badge variant="neutral">Уроков: {course.lessonCount}</Badge>
      </div>

      <div className="flex flex-1 flex-col gap-2">
        <h3 className="text-[17px] leading-snug font-medium text-fg-soft transition-colors group-hover:text-fg">
          {course.title}
        </h3>
        {variant === 'full' && course.description && (
          <p className="line-clamp-3 text-sm leading-relaxed text-faint">
            {course.description}
          </p>
        )}
      </div>

      <span className="flex items-center gap-1.5 text-sm text-accent/80 transition-colors group-hover:text-accent">
        Перейти
        <span
          aria-hidden
          className="transition-transform duration-200 group-hover:translate-x-0.5"
        >
          →
        </span>
      </span>
    </Link>
  )
}
