import type { Metadata } from 'next'
import Link from 'next/link'
import Navbar from '@/components/Navbar'
import SiteFooter from '@/components/SiteFooter'
import CourseCard from '@/components/CourseCard'
import { Container } from '@/components/ui/container'
import { getCoursesWithLessonCount } from '@/lib/courses'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Все курсы',
  description:
    'Курсы по JavaScript, Node.js, SQL, TypeScript, React и Docker — с практикой и ИИ-ассистентом по материалам уроков.',
}

export default async function CoursesPage() {
  const allCourses = await getCoursesWithLessonCount()

  return (
    <main className="flex min-h-dvh flex-col">
      <Navbar />

      <section className="border-b border-line">
        <Container className="py-12 text-center sm:py-14">
          <h1 className="text-3xl font-medium tracking-tight text-balance text-fg sm:text-4xl">
            Все <span className="text-accent">курсы</span>
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-subtle">
            Выбери курс и начни учиться прямо сейчас
          </p>
        </Container>
      </section>

      <section className="flex-1 py-10 sm:py-12">
        <Container>
          {allCourses.length === 0 ? (
            <p className="rounded-xl border border-dashed border-line bg-surface/50 px-5 py-12 text-center text-sm text-subtle">
              Курсы скоро появятся
            </p>
          ) : (
            <>
              <p className="mb-5 text-sm text-faint">
                Всего курсов: {allCourses.length} · доступ бесплатный
              </p>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {allCourses.map((course) => (
                  <CourseCard key={course.id} course={course} />
                ))}
              </div>
            </>
          )}

          <div className="mt-6 flex justify-end">
            <Link
              href="/"
              className="text-sm text-muted transition-colors hover:text-accent"
            >
              На главную →
            </Link>
          </div>
        </Container>
      </section>

      <SiteFooter />
    </main>
  )
}
