import Link from 'next/link'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import CourseCard from '@/components/CourseCard'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { getCoursesWithLessonCount } from '@/lib/courses'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const allCourses = await getCoursesWithLessonCount()
  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <div id="content" />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line">
        <div
          aria-hidden
          className="hero-glow pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="grid-lines pointer-events-none absolute inset-0"
        />

        <Container className="relative py-16 text-center sm:py-20 lg:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-accent-line/70 bg-accent-soft/70 px-3 py-1 text-[13px] text-accent">
            <span
              aria-hidden
              className="size-1.5 rounded-full bg-accent shadow-[0_0_8px_rgba(74,222,128,0.9)]"
            />
            Платформа для JS-разработчиков
          </span>

          <h1 className="mx-auto mt-6 max-w-3xl text-balance text-[32px] leading-[1.12] font-semibold tracking-tight text-fg sm:text-5xl lg:text-6xl">
            Учись <span className="text-accent">Node.js</span>
            <br className="hidden sm:block" /> с нуля до профи
          </h1>

          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-pretty text-subtle sm:text-[17px]">
            Практические курсы по JavaScript, Node.js, Express и современной
            бэкенд-разработке
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <ButtonLink href="/courses" size="lg" className="w-full sm:w-auto">
              Смотреть курсы
            </ButtonLink>
            <ButtonLink
              href="/register"
              variant="outline"
              size="lg"
              className="w-full sm:w-auto"
            >
              Создать аккаунт
            </ButtonLink>
          </div>

          <p className="mt-5 text-sm text-faint">
            ИИ-ассистент отвечает по материалам уроков
          </p>
        </Container>
      </section>

      {/* Курсы */}
      <section className="flex-1 py-14 sm:py-16">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-2xl font-medium tracking-tight text-fg">
                Популярные курсы
              </h2>
              <p className="mt-1 text-[15px] text-subtle">
                Начни с основ или сразу перейди к практике
              </p>
            </div>
            <Link
              href="/courses"
              className="text-sm text-muted transition-colors hover:text-accent"
            >
              Все курсы →
            </Link>
          </div>

          {allCourses.length === 0 ? (
            <p className="mt-8 rounded-xl border border-dashed border-line bg-surface/50 px-5 py-10 text-center text-sm text-subtle">
              Курсы скоро появятся
            </p>
          ) : (
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {allCourses.slice(0, 3).map((course) => (
                <CourseCard key={course.id} course={course} variant="compact" />
              ))}
            </div>
          )}
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-16">
        <Container>
          <div className="flex flex-col items-center pt-14 text-center">
            <h2 className="text-xl font-medium text-balance text-fg sm:text-2xl">
              Начни учиться сегодня
            </h2>
            <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-subtle">
              Все курсы бесплатные. Создай аккаунт за 30 секунд — доступ
              откроется сразу, подтверждение почты не нужно.
            </p>
            <ButtonLink href="/register" size="lg" className="mt-5">
              Зарегистрироваться
            </ButtonLink>
          </div>
        </Container>
      </section>

      <SiteFooter right={{ href: '/courses', label: 'Все курсы' }} />
    </main>
  )
}
