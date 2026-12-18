import Link from 'next/link'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import CourseCard from '@/components/CourseCard'
import { ButtonLink } from '@/components/ui/button'
import { Container } from '@/components/ui/container'
import { getCoursesWithLessonCount } from '@/lib/courses'
import { auth } from '@/auth'

export const dynamic = 'force-dynamic'

export default async function HomePage() {
  const [allCourses, session] = await Promise.all([
    getCoursesWithLessonCount(),
    auth(),
  ])
  const loggedIn = Boolean(session?.user)
  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <div id="content" />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="hero-glow pointer-events-none absolute inset-0"
        />
        <div
          aria-hidden
          className="grid-lines pointer-events-none absolute inset-0"
        />

        <Container className="relative pt-14 pb-6 text-center sm:pt-20 sm:pb-8 lg:pt-24 lg:pb-10">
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
            {!loggedIn && (
              <ButtonLink
                href="/register"
                variant="outline"
                size="lg"
                className="w-full sm:w-auto"
              >
                Создать аккаунт
              </ButtonLink>
            )}
          </div>

          <p className="mt-5 text-sm text-faint">
            ИИ-ассистент отвечает по материалам уроков
          </p>
        </Container>
      </section>

      {/* Курсы */}
      <section className="flex-1 pt-4 pb-10 sm:pt-6 sm:pb-12">
        <Container>
          <div className="text-center">
            <h2 className="text-2xl font-medium tracking-tight text-fg">
              Популярные курсы
            </h2>
            <p className="mt-1.5 text-[15px] text-subtle">
              Начни с основ или сразу перейди к практике
            </p>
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

          <div className="mt-6 flex justify-end">
            <Link
              href="/courses"
              className="text-sm text-muted transition-colors hover:text-accent"
            >
              Все курсы →
            </Link>
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="pb-16">
        <Container>
          <div className="mx-auto flex w-full max-w-4xl flex-col items-center rounded-2xl border border-line bg-surface px-6 py-10 text-center sm:px-10">
            <h2 className="text-xl font-medium text-balance text-fg sm:text-2xl">
              {loggedIn ? 'Продолжай учиться' : 'Начни учиться сегодня'}
            </h2>
            <p className="mt-2.5 max-w-md text-[15px] leading-relaxed text-subtle">
              {loggedIn
                ? 'Все твои курсы — в личном кабинете.'
                : 'Все курсы бесплатные. Создай аккаунт за 30 секунд — доступ откроется сразу, подтверждение почты не нужно.'}
            </p>
            <ButtonLink
              href={loggedIn ? '/dashboard' : '/register'}
              size="lg"
              className="mt-5"
            >
              {loggedIn ? 'Продолжить обучение' : 'Зарегистрироваться'}
            </ButtonLink>
          </div>
        </Container>
      </section>

      <SiteFooter />
    </main>
  )
}
