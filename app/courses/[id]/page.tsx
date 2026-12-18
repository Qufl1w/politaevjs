import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { courses, lessons } from '@/lib/db/schema'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import ChatWidget from '@/components/ChatWidget'
import { Badge } from '@/components/ui/badge'
import { ButtonLink } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Container } from '@/components/ui/container'
import { getCourseTag } from '@/lib/courses'
import { auth } from '@/auth'

type PageProps = { params: Promise<{ id: string }> }

async function loadCourse(id: string) {
  const courseId = Number(id)
  if (!Number.isInteger(courseId) || courseId < 1) return null

  const rows = await db.select().from(courses).where(eq(courses.id, courseId))
  return rows[0] ?? null
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params
  const course = await loadCourse(id)

  if (!course) return { title: 'Курс не найден' }

  return {
    title: course.title,
    description: course.description ?? `Курс «${course.title}» на PolitaevJS`,
    openGraph: {
      title: course.title,
      description: course.description ?? undefined,
    },
  }
}

export default async function CoursePage({ params }: PageProps) {
  const { id } = await params
  const course = await loadCourse(id)

  if (!course) {
    redirect('/courses')
  }

  const [courseLessons, session] = await Promise.all([
    db
      .select()
      .from(lessons)
      .where(eq(lessons.courseId, course.id))
      .orderBy(lessons.order),
    auth(),
  ])

  const loggedIn = Boolean(session?.user)
  const firstLesson = courseLessons[0]
  const cta = loggedIn
    ? firstLesson
      ? {
          href: `/courses/${course.id}/lessons/${firstLesson.id}`,
          label: 'Начать обучение',
        }
      : { href: '/dashboard', label: 'Продолжить обучение' }
    : { href: '/register', label: 'Записаться на курс' }

  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <div className="border-b border-line">
        <Container className="py-3">
          <Link
            href="/courses"
            className="text-sm text-subtle transition-colors hover:text-fg"
          >
            ← Все курсы
          </Link>
        </Container>
      </div>

      <Container className="flex-1 py-8 sm:py-10">
        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-10">
          {/* Левая часть */}
          <div className="min-w-0">
            <Badge>{getCourseTag(course.id)}</Badge>

            <h1 className="mt-4 text-2xl leading-tight font-medium tracking-tight text-fg sm:text-[32px]">
              {course.title}
            </h1>

            {course.description && (
              <p className="mt-3 max-w-2xl text-base leading-7 text-subtle">
                {course.description}
              </p>
            )}

            <div className="mt-9 flex items-baseline justify-between gap-4 border-b border-line pb-3">
              <h2 className="text-lg font-medium text-fg">Программа курса</h2>
              <span className="text-sm text-faint">
                {courseLessons.length} уроков
              </span>
            </div>

            {courseLessons.length === 0 ? (
              <p className="mt-6 rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-subtle">
                Уроки скоро появятся
              </p>
            ) : (
              <ol className="mt-4 flex flex-col gap-2">
                {courseLessons.map((lesson, index) => (
                  <li key={lesson.id}>
                    <Link
                      href={`/courses/${course.id}/lessons/${lesson.id}`}
                      className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-3.5 transition-colors hover:border-accent-line hover:bg-surface-2"
                    >
                      <span className="flex min-w-0 items-center gap-3.5">
                        <span className="w-5 shrink-0 text-[13px] text-faint tabular-nums">
                          {String(index + 1).padStart(2, '0')}
                        </span>
                        <span className="truncate text-[15px] text-fg-soft">
                          {lesson.title}
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className="shrink-0 text-sm text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
                      >
                        →
                      </span>
                    </Link>
                  </li>
                ))}
              </ol>
            )}
          </div>

          {/* Правая часть */}
          <Card className="p-5 sm:p-6 lg:sticky lg:top-20">
            <p className="text-2xl font-medium text-accent">Бесплатно</p>
            <p className="mt-1 text-sm text-faint">
              Полный доступ к курсу
            </p>

            <dl className="mt-5 flex flex-col gap-2.5 border-y border-line py-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-faint">Уроков</dt>
                <dd className="text-fg-soft tabular-nums">
                  {courseLessons.length}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-faint">Формат</dt>
                <dd className="text-fg-soft">Текст + ИИ-ассистент</dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-faint">Доступ</dt>
                <dd className="text-fg-soft">Навсегда</dd>
              </div>
            </dl>

            <ButtonLink href={cta.href} size="lg" className="mt-5 w-full">
              {cta.label}
            </ButtonLink>
            <Link
              href={loggedIn ? '/dashboard' : '/login'}
              className="mt-3 block text-center text-sm text-muted transition-colors hover:text-fg"
            >
              {loggedIn ? 'Личный кабинет →' : 'Уже записан? Войти'}
            </Link>

            <div className="mt-5 border-t border-line pt-5">
              <ChatWidget courseId={id} />
            </div>
          </Card>
        </div>
      </Container>

      <SiteFooter />
    </main>
  )
}
