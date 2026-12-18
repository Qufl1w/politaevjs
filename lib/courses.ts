import { db } from '@/lib/db'
import { courses, lessons } from '@/lib/db/schema'

/** Короткие подписи для карточек курсов. Неизвестный id → «Курс». */
const COURSE_TAGS: Record<number, string> = {
  1: 'JS',
  2: 'Node',
  3: 'SQL',
  4: 'TS',
  5: 'React',
  6: 'Docker',
}

export function getCourseTag(id: number): string {
  return COURSE_TAGS[id] ?? 'Курс'
}

export async function getCoursesWithLessonCount() {
    const allCourses = await db.select().from(courses).orderBy(courses.id)
    const allLessons = await db.select({ courseId: lessons.courseId}).from(lessons)

    return allCourses.map((course) => ({
        ...course,
    lessonCount: allLessons.filter((l) => l.courseId === course.id).length,
  }))
}

export type CourseWithLessonCount = Awaited<
  ReturnType<typeof getCoursesWithLessonCount>
>[number]
