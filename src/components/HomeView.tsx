import {
  ArrowRight,
  BookMarked,
  BookOpenText,
  CheckCircle2,
  Gamepad2,
  GraduationCap,
  Hand,
  Lightbulb,
  PenTool,
  PlayCircle,
  School,
  Sparkles,
} from 'lucide-react'
import { useState } from 'react'
import { CATEGORIES } from '../data/categories'
import { getLessonsByCategory, LESSONS } from '../data/lessons'
import type { Category, Lesson, SchoolStage } from '../types/geometry'
import { GeometryCanvas } from './GeometryCanvas'
import { Viewport3D } from './Viewport3D'

interface HomeViewProps {
  completedIds: string[]
  darkMode: boolean
  onSelectLesson: (id: string) => void
  onSelectSandbox: () => void
  onSelectGlossary: () => void
  onSelectGames: () => void
}

const ACCENT_BADGE: Record<Category['accent'], string> = {
  gold: 'bg-amber-500/15 text-amber-700 dark:text-amber-300 ring-amber-500/30',
  blue: 'bg-blue-500/15 text-blue-700 dark:text-blue-300 ring-blue-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 ring-emerald-500/30',
  violet: 'bg-violet-500/15 text-violet-700 dark:text-violet-300 ring-violet-500/30',
  rose: 'bg-rose-500/15 text-rose-700 dark:text-rose-300 ring-rose-500/30',
}

function LessonPreviewCard({
  lesson,
  completed,
  darkMode,
  onSelect,
}: {
  lesson: Lesson
  completed: boolean
  darkMode: boolean
  onSelect: () => void
}) {
  const defaultExtra =
    lesson.id === 'golden-rectangle'
      ? 5
      : lesson.extraSlider?.defaultValue ?? 0
  const is3D = lesson.mode === '3d' && Boolean(lesson.buildScene3D)
  const scene2D = is3D ? null : lesson.buildScene(lesson.initialPoints, defaultExtra)
  const scene3D = is3D && lesson.buildScene3D ? lesson.buildScene3D(defaultExtra) : null

  return (
    <button
      type="button"
      onClick={onSelect}
      className={`group flex flex-col overflow-hidden rounded-2xl border text-left transition-all duration-200 hover:-translate-y-0.5 ${
        darkMode
          ? 'border-slate-800 bg-slate-900/75 hover:border-amber-500/45 hover:shadow-lg hover:shadow-black/30'
          : 'border-stone-200/90 bg-white hover:border-amber-400/80 hover:shadow-md hover:shadow-amber-900/5'
      }`}
    >
      {/* Live Mini SVG Geometry Preview (2D or 3D!) */}
      <div
        className={`relative aspect-[700/400] w-full overflow-hidden border-b ${
          darkMode ? 'border-slate-800' : 'border-stone-100'
        }`}
      >
        {is3D && scene3D ? (
          <Viewport3D
            viewBox={lesson.viewBox}
            elements={scene3D.elements}
            currentStep={lesson.steps.length - 1}
            initialCamera={lesson.initialCamera3D}
            showConstruction={true}
            showLabels={false}
            showGrid={true}
            darkMode={darkMode}
            interactive={false}
          />
        ) : (
          <GeometryCanvas
            viewBox={lesson.viewBox}
            elements={scene2D?.elements ?? []}
            currentStep={lesson.steps.length - 1}
            controlPoints={[]}
            points={lesson.initialPoints}
            showConstruction={true}
            showLabels={false}
            showGrid={true}
            darkMode={darkMode}
            interactive={false}
          />
        )}

        {/* Grade Badge + optional 3D pill (top-left) */}
        {lesson.curriculum && (
          <div className="absolute left-2.5 top-2.5 flex items-center gap-1.5">
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold backdrop-blur-md ${
                lesson.curriculum.stage === 'altalanos'
                  ? 'bg-emerald-600/90 text-white shadow-xs'
                  : 'bg-amber-600/90 text-white shadow-xs'
              }`}
            >
              {lesson.curriculum.gradeLabel}
            </span>
            {is3D && (
              <span className="rounded-full bg-violet-600/90 px-2 py-0.5 text-[10px] font-extrabold text-white shadow-xs">
                3D
              </span>
            )}
          </div>
        )}

        {/* Status & Exam Tag (top-right) */}
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5">
          {completed && (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
              <CheckCircle2 className="h-3 w-3" />
              Kész
            </span>
          )}
          {lesson.curriculum?.examTag && (
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-md ${
                darkMode
                  ? 'bg-slate-950/80 text-slate-200 ring-1 ring-slate-700'
                  : 'bg-white/90 text-slate-700 ring-1 ring-stone-200'
              }`}
            >
              {lesson.curriculum.examTag}
            </span>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-[15px] font-bold leading-snug group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors">
          {lesson.shortTitle}
        </h3>
        <p
          className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${
            darkMode ? 'text-slate-400' : 'text-slate-600'
          }`}
        >
          {lesson.curriculum?.natFocus ?? lesson.summary}
        </p>

        <div className="mt-auto flex items-center justify-between pt-3.5 text-xs font-semibold">
          <span className={darkMode ? 'text-slate-500' : 'text-slate-400'}>
            {lesson.steps.length} lépés • ~{lesson.durationMin} perc
          </span>
          <span className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
            Megnyitás
            <ArrowRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </button>
  )
}

export function HomeView({
  completedIds,
  darkMode,
  onSelectLesson,
  onSelectSandbox,
  onSelectGlossary,
  onSelectGames,
}: HomeViewProps) {
  const [stageFilter, setStageFilter] = useState<'all' | SchoolStage>('all')
  const [gradeFilter, setGradeFilter] = useState<string>('all')

  const visibleCategories = CATEGORIES.filter((cat) => {
    if (stageFilter !== 'all' && cat.stage !== stageFilter) return false
    if (gradeFilter !== 'all' && cat.id !== gradeFilter) return false
    return true
  })

  const stagesToRender: {
    id: SchoolStage
    title: string
    subtitle: string
    icon: typeof School
    categories: Category[]
  }[] = (
    [
      {
        id: 'altalanos' as const,
        title: 'Általános iskola — Felső tagozat (5–8. évfolyam)',
        subtitle:
          'A szemléletes felfedezéstől és az első körző-vonalzó szerkesztésektől egészen a Püthagorasz-tételig és a középiskolai felvételiig.',
        icon: School,
      },
      {
        id: 'kozepiskola' as const,
        title: 'Középiskola — Gimnázium és Technikum (9–12. évfolyam)',
        subtitle:
          'Deduktív geometriai bizonyítások, aranymetszés, általános háromszögek trigonometriája és koordinátageometria az érettségiig.',
        icon: GraduationCap,
      },
    ] as const
  )
    .map((s) => ({
      ...s,
      categories: visibleCategories.filter((c) => c.stage === s.id),
    }))
    .filter((s) => s.categories.length > 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-8 pb-16">
      {/* Editorial NAT Hero Banner */}
      <section
        className={`relative overflow-hidden rounded-3xl border p-6 sm:p-8 lg:p-10 ${
          darkMode
            ? 'border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30'
            : 'border-amber-200/80 bg-gradient-to-br from-white via-[#fcfaf5] to-amber-50/70'
        }`}
      >
        <div className="max-w-3xl space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 ring-1 ring-emerald-500/30">
            <BookMarked className="h-3.5 w-3.5" />
            Magyar Nemzeti Alaptanterv (NAT) szerint • 5–12. évfolyam • {LESSONS.length} lecke
          </div>

          <h1 className="font-serif-display text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight leading-[1.12]">
            Geometria az 5. osztálytól az érettségiig —{' '}
            <span className="text-amber-600 dark:text-amber-400">
              mozgasd meg és lásd meg, miért igaz!
            </span>
          </h1>

          <p
            className={`text-sm sm:text-base leading-relaxed max-w-2xl ${
              darkMode ? 'text-slate-300' : 'text-slate-600'
            }`}
          >
            A <strong>GeoMűhely</strong> pontosan abban a sorrendben építi fel a geometriai
            tananyagot, ahogyan a magyar iskolákban tanulod: az <strong>általános iskola felső
            tagozatának</strong> szemléletes alapszerkesztéseitől eljutunk a{' '}
            <strong>középiskolai bizonyításokig</strong>, az aranymetszésig, a trigonometriáig
            és a koordinátageometriáig.
          </p>

          {/* 3 Feature Pills */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
            <div
              className={`flex items-start gap-2.5 rounded-2xl p-3 border ${
                darkMode
                  ? 'border-slate-800 bg-slate-950/60'
                  : 'border-stone-200/80 bg-white/85'
              }`}
            >
              <Hand className="h-4 w-4 text-rose-500 mt-0.5 shrink-0" />
              <div className="text-xs">
                <div className="font-bold">Mozgatható ábrák</div>
                <div className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
                  Húzd a piros pontokat — minden tétel élőben igazolódik
                </div>
              </div>
            </div>
            <div
              className={`flex items-start gap-2.5 rounded-2xl p-3 border ${
                darkMode
                  ? 'border-slate-800 bg-slate-950/60'
                  : 'border-stone-200/80 bg-white/85'
              }`}
            >
              <PlayCircle className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
              <div className="text-xs">
                <div className="font-bold">Évfolyamra szabott menet</div>
                <div className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
                  Minden leckénél látod, mikor és hogyan tanulják az iskolában
                </div>
              </div>
            </div>
            <div
              className={`flex items-start gap-2.5 rounded-2xl p-3 border ${
                darkMode
                  ? 'border-slate-800 bg-slate-950/60'
                  : 'border-stone-200/80 bg-white/85'
              }`}
            >
              <Lightbulb className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
              <div className="text-xs">
                <div className="font-bold">Közérthető bizonyítás & kvíz</div>
                <div className={darkMode ? 'text-slate-400' : 'text-slate-500'}>
                  Ábrával összekapcsolt lépések, képletek és gyakorló kérdések
                </div>
              </div>
            </div>
          </div>

          {/* Primary Actions */}
          <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5">
            <button
              type="button"
              onClick={() => onSelectLesson('points-lines-segments')}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 min-h-[42px] text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-500 transition-colors"
            >
              <School className="h-4 w-4" />
              Kezdés: Alapfogalmak
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onSelectGames}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 min-h-[42px] text-sm font-bold text-white shadow-sm shadow-amber-500/25 hover:bg-amber-400 transition-colors"
            >
              <Gamepad2 className="h-4 w-4" />
              Játéksarok &amp; Jelvények
            </button>
            <button
              type="button"
              onClick={onSelectGlossary}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 min-h-[42px] text-sm font-bold text-white shadow-sm shadow-violet-600/25 hover:bg-violet-500 transition-colors"
            >
              <BookOpenText className="h-4 w-4" />
              Fogalomgyűjtemény
            </button>
            <button
              type="button"
              onClick={onSelectSandbox}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 min-h-[42px] text-sm font-bold border transition-colors ${
                darkMode
                  ? 'border-slate-700 bg-slate-900 text-slate-200 hover:border-emerald-500/60'
                  : 'border-stone-300 bg-white text-slate-800 hover:border-emerald-500'
              }`}
            >
              <PenTool className="h-4 w-4 text-emerald-500" />
              Szerkesztő homokozó
            </button>
          </div>
        </div>
      </section>

      {/* Interactive Stage & Grade Filter Strip */}
      <section
        className={`rounded-2xl border p-3.5 sm:p-4 space-y-3 ${
          darkMode ? 'border-slate-800 bg-slate-900/75' : 'border-stone-200/90 bg-white shadow-xs'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2">
          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            {(
              [
                { id: 'all', label: 'Teljes tanterv (5–12. évf.)' },
                { id: 'altalanos', label: 'Általános iskola (5–8. évf.)' },
                { id: 'kozepiskola', label: 'Középiskola (9–12. évf.)' },
              ] as const
            ).map((btn) => {
              const active = stageFilter === btn.id
              return (
                <button
                  key={btn.id}
                  type="button"
                  onClick={() => {
                    setStageFilter(btn.id)
                    setGradeFilter('all')
                  }}
                  className={`shrink-0 rounded-xl px-3.5 py-2 min-h-[38px] text-xs sm:text-sm font-bold transition-all ${
                    active
                      ? 'bg-blue-600 text-white shadow-xs'
                      : darkMode
                        ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                        : 'bg-stone-100 text-slate-700 hover:bg-stone-200/80'
                  }`}
                >
                  {btn.label}
                </button>
              )
            })}
          </div>

          <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {visibleCategories.reduce((acc, c) => acc + getLessonsByCategory(c.id).length, 0)} lecke megjelenítve
          </span>
        </div>

        {/* Specific Grade Chips */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 pt-2 border-t border-stone-200/70 dark:border-slate-800 overflow-x-auto no-scrollbar">
          <span className={`shrink-0 text-[11px] font-bold mr-1 ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            Évfolyam:
          </span>
          <button
            type="button"
            onClick={() => setGradeFilter('all')}
            className={`shrink-0 rounded-lg px-3 py-1.5 min-h-[34px] text-xs font-bold transition-colors ${
              gradeFilter === 'all'
                ? 'bg-amber-500 text-white'
                : darkMode
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
            }`}
          >
            Mind
          </button>
          {CATEGORIES.filter((c) => stageFilter === 'all' || c.stage === stageFilter).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setGradeFilter(cat.id)}
              className={`shrink-0 rounded-lg px-3 py-1.5 min-h-[34px] text-xs font-bold transition-colors ${
                gradeFilter === cat.id
                  ? 'bg-amber-500 text-white'
                  : darkMode
                    ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    : 'bg-stone-100 text-slate-600 hover:bg-stone-200'
              }`}
            >
              {cat.gradeBadge}
            </button>
          ))}
        </div>
      </section>

      {/* School Stages -> Grade Sections -> Lesson Cards */}
      {stagesToRender.map((stageBlock) => {
        const StageIcon = stageBlock.icon
        return (
          <div key={stageBlock.id} className="space-y-8">
            {/* Stage Banner */}
            <div
              className={`flex items-start gap-3.5 rounded-2xl border p-4 sm:p-5 ${
                stageBlock.id === 'altalanos'
                  ? darkMode
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-emerald-200 bg-emerald-50/70'
                  : darkMode
                    ? 'border-amber-500/30 bg-amber-500/10'
                    : 'border-amber-200 bg-amber-50/70'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-white shadow-xs ${
                  stageBlock.id === 'altalanos' ? 'bg-emerald-600' : 'bg-amber-600'
                }`}
              >
                <StageIcon className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  {stageBlock.title}
                </h2>
                <p
                  className={`mt-0.5 text-xs sm:text-sm ${
                    darkMode ? 'text-slate-300' : 'text-slate-700'
                  }`}
                >
                  {stageBlock.subtitle}
                </p>
              </div>
            </div>

            {/* Grade Groups inside this School Stage */}
            {stageBlock.categories.map((category) => {
              const items = getLessonsByCategory(category.id)
              return (
                <section key={category.id} className="space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span
                        className={`rounded-full px-3 py-0.5 text-xs font-extrabold ring-1 ${ACCENT_BADGE[category.accent]}`}
                      >
                        {category.gradeBadge}
                      </span>
                      <h3 className="text-lg sm:text-xl font-extrabold tracking-tight">
                        {category.title.replace(/^[^—]+—\s*/, '')}
                      </h3>
                      <span className={`text-xs font-semibold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                        ({items.length} lecke)
                      </span>
                    </div>
                    <p className={`text-sm ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                      {category.description}
                    </p>
                    <p
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        darkMode ? 'text-amber-300/90' : 'text-amber-800'
                      }`}
                    >
                      <Sparkles className="h-3.5 w-3.5 shrink-0" />
                      {category.methodology}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((lesson) => (
                      <LessonPreviewCard
                        key={lesson.id}
                        lesson={lesson}
                        completed={completedIds.includes(lesson.id)}
                        darkMode={darkMode}
                        onSelect={() => onSelectLesson(lesson.id)}
                      />
                    ))}
                  </div>
                </section>
              )
            })}
          </div>
        )
      })}
    </div>
  )
}
