import type { Lesson } from '../../types/geometry'
import { NAT_CURRICULUM_MAP } from '../curriculumMap'
import { CIRCLE_AND_CONSTRUCTION_LESSONS } from './circlesAndConstructions'
import { EXTRA_CORE_LESSONS } from './extraCore'
import { GOLDEN_RATIO_LESSONS } from './goldenRatio'
import { NAT_3D_LESSONS } from './nat3dSolids'
import { NAT_3D_EXTENDED_LESSONS } from './nat3dSolidsExtended'
import { NAT_BOOKEND_LESSONS } from './natBookends'
import { NAT_HIGH_1112_LESSONS } from './natHigh1112'
import { NAT_HIGH_910_LESSONS } from './natHigh910'
import { NAT_INTRO_LESSONS } from './natIntroFoundations'
import { NAT_PLANE_FIGURE_LESSONS } from './natPlaneFigures'
import { NAT_PRIMARY_567_LESSONS } from './natPrimary567'
import { NAT_PRIMARY_8_LESSONS } from './natPrimary8'
import { SIMILARITY_LESSONS } from './similarity'
import { TRIANGLE_LESSONS } from './triangles'
import { TRIGONOMETRY_LESSONS } from './trigonometry'

const RAW_LESSONS: Lesson[] = [
  ...NAT_INTRO_LESSONS,
  ...NAT_PLANE_FIGURE_LESSONS,
  ...NAT_3D_LESSONS,
  ...NAT_3D_EXTENDED_LESSONS,
  ...NAT_PRIMARY_567_LESSONS,
  ...NAT_PRIMARY_8_LESSONS,
  ...NAT_HIGH_910_LESSONS,
  ...NAT_HIGH_1112_LESSONS,
  ...NAT_BOOKEND_LESSONS,
  ...GOLDEN_RATIO_LESSONS,
  ...TRIANGLE_LESSONS,
  ...EXTRA_CORE_LESSONS,
  ...CIRCLE_AND_CONSTRUCTION_LESSONS,
  ...SIMILARITY_LESSONS,
  ...TRIGONOMETRY_LESSONS,
]

export const LESSONS: Lesson[] = RAW_LESSONS.map((lesson) => {
  const mapping = NAT_CURRICULUM_MAP[lesson.id]
  if (!mapping) return lesson
  return {
    ...lesson,
    categoryId: mapping.categoryId,
    curriculum: mapping.curriculum,
  }
}).sort((a, b) => {
  const oa = NAT_CURRICULUM_MAP[a.id]?.order ?? 999
  const ob = NAT_CURRICULUM_MAP[b.id]?.order ?? 999
  return oa - ob
})

export function getLessonById(id: string): Lesson | undefined {
  return LESSONS.find((l) => l.id === id)
}

export function getLessonsByCategory(categoryId: string): Lesson[] {
  return LESSONS.filter((l) => l.categoryId === categoryId)
}
