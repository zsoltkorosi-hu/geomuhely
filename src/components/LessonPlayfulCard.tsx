import { CheckCircle2, Circle, Sparkles, Star, Target } from 'lucide-react'
import type { PlayfulGuide } from '../data/playfulGuides'
import { RichMathText } from './MathText'

interface LessonPlayfulCardProps {
  guide: PlayfulGuide
  lessonId: string
  completedMissionIds: string[]
  darkMode: boolean
}

export function LessonPlayfulCard({
  guide,
  lessonId,
  completedMissionIds,
  darkMode,
}: LessonPlayfulCardProps) {
  const missionKeys = guide.missions.map((m) => `${lessonId}:${m.id}`)
  const doneCount = missionKeys.filter((k) => completedMissionIds.includes(k)).length
  const allDone = guide.missions.length > 0 && doneCount === guide.missions.length

  return (
    <section
      className={`rounded-2xl border p-4 transition-colors ${
        allDone
          ? darkMode
            ? 'border-emerald-500/40 bg-gradient-to-br from-emerald-950/35 via-slate-900/85 to-amber-950/20'
            : 'border-emerald-300/90 bg-gradient-to-br from-emerald-50/85 via-white to-amber-50/60 shadow-xs'
          : darkMode
            ? 'border-amber-500/25 bg-gradient-to-br from-amber-950/25 via-slate-900/85 to-slate-900/80'
            : 'border-amber-200/90 bg-gradient-to-br from-amber-50/75 via-white to-orange-50/45 shadow-xs'
      }`}
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Everyday Story Hook */}
        <div className="lg:col-span-7 flex items-start gap-3">
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl text-2xl shadow-xs ${
              darkMode ? 'bg-slate-800/90 ring-1 ring-slate-700' : 'bg-white ring-1 ring-amber-200/80'
            }`}
            aria-hidden="true"
          >
            {guide.emoji}
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                <Sparkles className="h-3 w-3" />
                Hol látod a való életben?
              </span>
              <h2 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
                {guide.hookTitle}
              </h2>
            </div>
            <p className={`text-xs sm:text-[13px] leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
              <RichMathText text={guide.story} />
            </p>
          </div>
        </div>

        {/* Live Auto-Verified Interactive Missions */}
        <div
          className={`lg:col-span-5 rounded-xl border p-3 space-y-2 ${
            darkMode ? 'border-slate-800 bg-slate-950/60' : 'border-stone-200/80 bg-white/90'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-700 dark:text-blue-300">
              <Target className="h-3.5 w-3.5" />
              Próbáld ki az ábrán!
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-extrabold ${
                allDone
                  ? 'bg-emerald-600 text-white'
                  : darkMode
                    ? 'bg-slate-800 text-amber-300'
                    : 'bg-amber-100 text-amber-900'
              }`}
            >
              <Star className={`h-3 w-3 ${allDone ? 'fill-white' : 'fill-amber-500 text-amber-500'}`} />
              {allDone ? 'Küldetés kész!' : `${doneCount} / ${guide.missions.length}`}
            </span>
          </div>

          <ul className="space-y-1.5">
            {guide.missions.map((mission) => {
              const fullKey = `${lessonId}:${mission.id}`
              const done = completedMissionIds.includes(fullKey)
              return (
                <li
                  key={mission.id}
                  className={`flex items-start gap-2 rounded-lg px-2 py-1.5 text-xs transition-all ${
                    done
                      ? darkMode
                        ? 'bg-emerald-500/15 text-emerald-200'
                        : 'bg-emerald-50 text-emerald-900'
                      : darkMode
                        ? 'text-slate-300'
                        : 'text-slate-700'
                  }`}
                >
                  {done ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500 mt-0.5" />
                  ) : (
                    <Circle className="h-4 w-4 shrink-0 text-slate-400 mt-0.5" />
                  )}
                  <span className={done ? 'font-semibold line-through decoration-emerald-500/60' : 'font-medium'}>
                    {mission.text}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
