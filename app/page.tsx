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
  const totalLessons = allCourses.reduce(
    (sum, course) => sum + course.lessonCount,
    0,
  )

  const stats = [
    { value: allCourses.length, label: 'курсов' },
    { value: totalLessons, label: 'уроков' },
    { value: '0 ₽', label: 'доступ' },
  ]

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

          <p className="mx-auto mt-5 max-w-md text-[15px] leading-relaxed text-pretty text-subtle sm:text-base">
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

          <p className="mt-5 text-[13px] text-faint">
            Бесплатно · без карты · ИИ-ассистент по материалам уроков
          </p>
        </Container>
      </section>

      {/* Статистика */}
      <section
        aria-label="Платформа в цифрах"
        className="border-b border-line bg-surface/40"
      >
        <Container>
          <dl className="grid grid-cols-3 divide-x divide-line">
            {stats.map((stat) => (
              <div key={stat.label} className="px-2 py-6 text-center">
                <dt className="text-2xl font-medium text-fg tabular-nums sm:text-3xl">
                  {stat.value}
                </dt>
                <dd className="mt-1 text-xs text-subtle sm:text-sm">
                  {stat.label}
                </dd>
              </div>
            ))}
          </dl>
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
              <p className="mt-1 text-sm text-subtle">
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
          <div className="relative overflow-hidden rounded-2xl border border-line bg-surface px-6 py-10 text-center sm:px-10">
            <div
              aria-hidden
              className="pointer-events-none absolute inset-x-0 -top-24 h-48 bg-[radial-gradient(50%_100%_at_50%_100%,rgba(74,222,128,0.16),transparent)]"
            />
            <h2 className="relative text-xl font-medium text-balance text-fg sm:text-2xl">
              Начни учиться сегодня
            </h2>
            <p className="relative mx-auto mt-2 max-w-sm text-sm leading-relaxed text-subtle">
              Регистрация занимает около 30 секунд, подтверждение почты не
              требуется
            </p>
            <ButtonLink
              href="/register"
              size="lg"
              className="relative mt-6 w-full sm:w-auto"
            >
              Зарегистрироваться
            </ButtonLink>
          </div>
        </Container>
      </section>

      <SiteFooter right={{ href: '/courses', label: 'Все курсы' }} />
    </main>
  )
}
