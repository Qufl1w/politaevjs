import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { auth } from '@/auth'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import { Container } from '@/components/ui/container'
import { getCoursesWithLessonCount } from '@/lib/courses'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Личный кабинет',
}

export default async function DashboardPage() {
  const session = await auth()

  if (!session?.user) {
    redirect('/login')
  }

  const user = session.user as { id: string; name: string; email: string }
  const allCourses = await getCoursesWithLessonCount()
  const initial = user.name?.trim().charAt(0).toUpperCase() || 'П'

  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <Container className="flex-1 py-8 sm:py-10">
        {/* Приветствие */}
        <div className="flex items-center gap-4 border-b border-line pb-8">
          <div
            aria-hidden
            className="grid size-12 shrink-0 place-items-center rounded-full border border-accent-line bg-accent-soft text-lg font-medium text-accent"
          >
            {initial}
          </div>
          <div className="min-w-0">
            <h1 className="line-clamp-2 text-xl leading-snug font-medium tracking-tight break-words text-fg sm:text-2xl">
              Привет, <span className="text-accent">{user.name}</span>
            </h1>
            <p className="mt-0.5 truncate text-[15px] text-faint">{user.email}</p>
          </div>
        </div>

        {/* Курсы */}
        <section className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-lg font-medium text-fg">Курсы</h2>
            <span className="text-sm text-faint">
              Доступно: {allCourses.length}
            </span>
          </div>

          {allCourses.length === 0 ? (
            <p className="mt-4 rounded-xl border border-dashed border-line px-5 py-10 text-center text-sm text-subtle">
              Курсы скоро появятся
            </p>
          ) : (
            <ul className="mt-4 flex flex-col gap-2">
              {allCourses.map((course) => (
                <li key={course.id}>
                  <Link
                    href={`/courses/${course.id}`}
                    className="group flex items-center justify-between gap-4 rounded-xl border border-line bg-surface px-4 py-4 transition-colors hover:border-accent-line hover:bg-surface-2 sm:px-5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-[15px] font-medium text-fg-soft transition-colors group-hover:text-fg">
                        {course.title}
                      </p>
                      <p className="mt-0.5 text-sm text-faint">
                        Уроков: {course.lessonCount}
                      </p>
                    </div>
                    <span
                      aria-hidden
                      className="shrink-0 text-sm text-faint transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-accent"
                    >
                      →
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </Container>

      <SiteFooter />
    </main>
  )
}
