import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { courses, lessons } from '@/lib/db/schema'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import ChatWidget from '@/components/ChatWidget'
import { Container } from '@/components/ui/container'
import { cn } from '@/lib/utils'

type PageProps = { params: Promise<{ id: string; lessonId: string }> }

async function loadLesson(id: string, lessonId: string) {
  const courseId = Number(id)
  const lessonNumber = Number(lessonId)

  if (
    !Number.isInteger(courseId) ||
    courseId < 1 ||
    !Number.isInteger(lessonNumber) ||
    lessonNumber < 1
  ) {
    return null
  }

  const courseRows = await db.select().from(courses).where(eq(courses.id, courseId))
  const course = courseRows[0]
  if (!course) return null

  const courseLessons = await db
    .select()
    .from(lessons)
    .where(eq(lessons.courseId, courseId))
    .orderBy(lessons.order)

  const index = courseLessons.findIndex((lesson) => lesson.id === lessonNumber)
  if (index === -1) return null

  return {
    course,
    lesson: courseLessons[index],
    index,
    total: courseLessons.length,
    prev: courseLessons[index - 1],
    next: courseLessons[index + 1],
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id, lessonId } = await params
  const data = await loadLesson(id, lessonId)

  if (!data) return { title: 'Урок не найден' }

  return {
    title: data.lesson.title,
    description: `Урок ${data.index + 1} курса «${data.course.title}» на PolitaevJS`,
  }
}

export default async function LessonPage({ params }: PageProps) {
  const { id, lessonId } = await params
  const data = await loadLesson(id, lessonId)

  if (!data) {
    redirect(`/courses/${id}`)
  }

  const { course, lesson, index, total, prev, next } = data
  const href = (lessonId: number) => `/courses/${course.id}/lessons/${lessonId}`

  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <div className="border-b border-line">
        <Container className="py-3">
          <Link
            href={`/courses/${course.id}`}
            className="block truncate text-sm text-subtle transition-colors hover:text-fg"
          >
            ← {course.title}
          </Link>
        </Container>
      </div>

      <Container size="narrow" className="flex-1 py-8 sm:py-10">
        <p className="flex items-center gap-2 text-sm text-accent">
          <span
            aria-hidden
            className="h-px w-5 bg-accent-line"
          />
          Урок {index + 1} из {total}
        </p>

        <h1 className="mt-3 text-2xl leading-tight font-medium tracking-tight text-balance text-fg sm:text-[32px]">
          {lesson.title}
        </h1>

        <article className="mt-6 border-t border-line pt-6 text-[15px] leading-8 break-words whitespace-pre-wrap text-fg-soft/90 sm:text-base">
          {lesson.content ?? 'Материал урока скоро появится'}
        </article>

        <div className="mt-8 max-w-sm border-t border-line pt-6">
          <ChatWidget courseId={id} />
        </div>

        <nav
          aria-label="Навигация по урокам"
          className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
        >
          {prev ? (
            <Link
              href={href(prev.id)}
              className="group flex flex-col gap-1 rounded-xl border border-line bg-surface px-4 py-3 transition-colors hover:border-accent-line hover:bg-surface-2"
            >
              <span className="text-xs tracking-wide text-faint uppercase">
                ← Предыдущий урок
              </span>
              <span className="truncate text-sm text-fg-soft transition-colors group-hover:text-fg">
                {prev.title}
              </span>
            </Link>
          ) : (
            <span aria-hidden className="hidden sm:block" />
          )}

          {next ? (
            <Link
              href={href(next.id)}
              className={cn(
                'group flex flex-col gap-1 rounded-xl border border-line bg-surface px-4 py-3 text-right transition-colors hover:border-accent-line hover:bg-surface-2',
                !prev && 'sm:col-start-2',
              )}
            >
              <span className="text-xs tracking-wide text-accent/80 uppercase">
                Следующий урок →
              </span>
              <span className="truncate text-sm text-fg-soft transition-colors group-hover:text-fg">
                {next.title}
              </span>
            </Link>
          ) : (
            <Link
              href={`/courses/${course.id}`}
              className={cn(
                'flex flex-col gap-1 rounded-xl border border-line bg-surface px-4 py-3 text-right transition-colors hover:border-accent-line hover:bg-surface-2',
                !prev && 'sm:col-start-2',
              )}
            >
              <span className="text-xs tracking-wide text-accent/80 uppercase">
                Курс пройден
              </span>
              <span className="truncate text-sm text-fg-soft">
                Вернуться к программе →
              </span>
            </Link>
          )}
        </nav>
      </Container>

      <SiteFooter />
    </main>
  )
}
