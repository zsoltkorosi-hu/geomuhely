import {
  ArrowDownAZ,
  BookOpen,
  BookOpenText,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  Gamepad2,
  GraduationCap,
  Home,
  Layers,
  PenTool,
  School,
  Search,
  Sparkles,
  X,
} from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from '../data/categories'
import { LESSON_TOPIC_MAP, TOPIC_GROUPS } from '../data/curriculumMap'
import { EXPLORER_BADGES } from '../data/gamesData'
import { GLOSSARY_ENTRIES } from '../data/glossary'
import { LESSONS } from '../data/lessons'
import type { Category, Lesson, SchoolStage } from '../types/geometry'

interface SidebarProps {
  activeView: 'home' | 'sandbox' | 'glossary' | 'games' | 'lesson'
  activeLessonId: string | null
  completedIds: string[]
  earnedBadgeCount: number
  darkMode: boolean
  mobileOpen: boolean
  onCloseMobile: () => void
  onSelectHome: () => void
  onSelectSandbox: () => void
  onSelectGlossary: () => void
  onSelectGames: () => void
  onSelectLesson: (id: string) => void
}

type MenuSortMode = 'grade' | 'topic' | 'alpha'

const STORAGE_MENU_MODE_KEY = 'geomuhely-menu-mode-v1'

const ACCENT_DOT: Record<Category['accent'], string> = {
  gold: 'bg-amber-500',
  blue: 'bg-blue-500',
  emerald: 'bg-emerald-500',
  violet: 'bg-violet-500',
  rose: 'bg-rose-500',
}

const STAGES: { id: SchoolStage; label: string; sub: string; icon: typeof School }[] = [
  { id: 'altalanos', label: 'Általános iskola', sub: 'Bevezető & 5–8.', icon: School },
  { id: 'kozepiskola', label: 'Középiskola', sub: '9–12. évf.', icon: GraduationCap },
]

/** Clean Hungarian alphabetical display label (strips leading "1. " or "A "/"Az " and capitalizes) */
function getAlphaDisplayLabel(lesson: Lesson): string {
  if (lesson.id.startsWith('golden-')) {
    return lesson.title
  }
  const cleaned = lesson.shortTitle.replace(/^(A|Az)\s+/i, '')
  return cleaned ? cleaned.charAt(0).toUpperCase() + cleaned.slice(1) : lesson.shortTitle
}

/** First base letter in Hungarian (normalizes accented initials like Á→A, É→E, Ö/Ő→O) */
function getAlphaBucket(label: string): string {
  const first = label.trim().charAt(0).toUpperCase()
  const base = first.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  return base || '#'
}

export function Sidebar({
  activeView,
  activeLessonId,
  completedIds,
  earnedBadgeCount,
  darkMode,
  mobileOpen,
  onCloseMobile,
  onSelectHome,
  onSelectSandbox,
  onSelectGlossary,
  onSelectGames,
  onSelectLesson,
}: SidebarProps) {
  const [query, setQuery] = useState('')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const [menuMode, setMenuMode] = useState<MenuSortMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MENU_MODE_KEY)
      if (saved === 'grade' || saved === 'topic' || saved === 'alpha') return saved
    } catch {
      // ignore
    }
    return 'grade'
  })

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MENU_MODE_KEY, menuMode)
    } catch {
      // ignore
    }
  }, [menuMode])

  // Lock page scroll while mobile slide-over drawer is open
  useEffect(() => {
    if (!mobileOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [mobileOpen])

  const matchesQuery = (lesson: Lesson, extraText = ''): boolean => {
    const q = query.trim().toLowerCase()
    if (!q) return true
    return (
      lesson.title.toLowerCase().includes(q) ||
      lesson.shortTitle.toLowerCase().includes(q) ||
      lesson.subtitle.toLowerCase().includes(q) ||
      extraText.toLowerCase().includes(q) ||
      (lesson.curriculum?.examTag?.toLowerCase().includes(q) ?? false) ||
      (lesson.curriculum?.gradeLabel.toLowerCase().includes(q) ?? false)
    )
  }

  // MODE 1: NAT Grade grouping (Általános iskola 5–8. -> Középiskola 9–12.)
  const groupedByStage = useMemo(() => {
    return STAGES.map((stage) => {
      const stageCategories = CATEGORIES.filter((c) => c.stage === stage.id)
        .map((cat) => {
          const items = LESSONS.filter(
            (l) => l.categoryId === cat.id && matchesQuery(l, `${cat.title} ${cat.gradeBadge}`)
          )
          return { category: cat, items }
        })
        .filter((g) => g.items.length > 0)
      return { stage, groups: stageCategories }
    }).filter((s) => s.groups.length > 0)
  }, [query])

  // MODE 2: Thematic Topic grouping (8 geometry domains)
  const groupedByTopic = useMemo(() => {
    return TOPIC_GROUPS.map((topic) => {
      const items = LESSONS.filter(
        (l) => LESSON_TOPIC_MAP[l.id] === topic.id && matchesQuery(l, topic.title)
      )
      return { topic, items }
    }).filter((g) => g.items.length > 0)
  }, [query])

  // MODE 3: Hungarian Alphabetical order (A–Z)
  const groupedAlpha = useMemo(() => {
    const filtered = LESSONS.filter((l) => matchesQuery(l)).sort((a, b) =>
      getAlphaDisplayLabel(a).localeCompare(getAlphaDisplayLabel(b), 'hu')
    )
    const buckets: { letter: string; items: Lesson[] }[] = []
    for (const lesson of filtered) {
      const letter = getAlphaBucket(getAlphaDisplayLabel(lesson))
      const existing = buckets.find((b) => b.letter === letter)
      if (existing) existing.items.push(lesson)
      else buckets.push({ letter, items: [lesson] })
    }
    return buckets
  }, [query])

  const progressPct = Math.round((completedIds.length / LESSONS.length) * 100)

  const toggleGroup = (key: string) => {
    setCollapsed((prev) => ({ ...prev, [key]: !prev[key] }))
  }

  const renderLessonRow = (lesson: Lesson, displayTitle: string, showGradePill = false) => {
    const isActive = lesson.id === activeLessonId
    const isDone = completedIds.includes(lesson.id)
    const shortGrade = lesson.curriculum?.gradeLabel.replace(' évfolyam', '')
    return (
      <button
        key={lesson.id}
        type="button"
        onClick={() => {
          onSelectLesson(lesson.id)
          onCloseMobile()
        }}
        className={`group flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-left text-[13px] transition-all ${
          isActive
            ? darkMode
              ? 'bg-blue-500/15 text-blue-300 font-semibold ring-1 ring-blue-500/35'
              : 'bg-white text-blue-700 font-semibold shadow-xs ring-1 ring-blue-200'
            : darkMode
              ? 'text-slate-300 hover:bg-slate-900/90 hover:text-white'
              : 'text-slate-700 hover:bg-stone-200/55 hover:text-slate-950'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {isDone ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
          ) : (
            <BookOpen
              className={`h-3.5 w-3.5 shrink-0 ${
                isActive
                  ? 'text-blue-500'
                  : darkMode
                    ? 'text-slate-600 group-hover:text-slate-400'
                    : 'text-slate-400 group-hover:text-slate-600'
              }`}
            />
          )}
          <span className="truncate">{displayTitle}</span>
        </div>
        {showGradePill && shortGrade && (
          <span
            className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
              lesson.curriculum?.stage === 'altalanos'
                ? darkMode
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'bg-emerald-50 text-emerald-700'
                : darkMode
                  ? 'bg-amber-500/15 text-amber-300'
                  : 'bg-amber-50 text-amber-800'
            }`}
          >
            {shortGrade}
          </span>
        )}
      </button>
    )
  }

  const content = (
    <div
      className={`flex h-full flex-col border-r transition-colors ${
        darkMode
          ? 'border-slate-800 bg-slate-950/95 text-slate-100'
          : 'border-stone-200/90 bg-[#fbfaf7] text-slate-900'
      }`}
    >
      {/* Brand Header */}
      <div
        className={`flex items-center justify-between px-4 py-4 border-b ${
          darkMode ? 'border-slate-800/80' : 'border-stone-200/80'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onSelectHome()
            onCloseMobile()
          }}
          className="flex items-center gap-2.5 text-left group"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-sm shadow-amber-500/25 transition-transform group-hover:scale-105">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-extrabold tracking-tight leading-tight">
              GeoMűhely
            </div>
            <div
              className={`text-[11px] font-medium ${
                darkMode ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              NAT geometria • 5–12. évf.
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Menü bezárása"
          className={`rounded-lg p-1.5 lg:hidden ${
            darkMode ? 'hover:bg-slate-800 text-slate-400' : 'hover:bg-stone-200/70 text-slate-500'
          }`}
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Home + Sandbox + Search + Menu Grouping Switcher */}
      <div className="p-3 space-y-2">
        <button
          type="button"
          onClick={() => {
            onSelectHome()
            onCloseMobile()
          }}
          className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
            activeView === 'home'
              ? darkMode
                ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/30'
                : 'bg-amber-50 text-amber-900 ring-1 ring-amber-300/80 shadow-xs'
              : darkMode
                ? 'text-slate-300 hover:bg-slate-800/80'
                : 'text-slate-700 hover:bg-stone-200/60'
          }`}
        >
          <Home className="h-4 w-4 shrink-0" />
          <span>NAT tantervi térkép</span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectSandbox()
            onCloseMobile()
          }}
          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
            activeView === 'sandbox'
              ? darkMode
                ? 'bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/35'
                : 'bg-emerald-50 text-emerald-900 ring-1 ring-emerald-300/80 shadow-xs'
              : darkMode
                ? 'text-slate-300 hover:bg-slate-800/80'
                : 'text-slate-700 hover:bg-stone-200/60'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <PenTool className="h-4 w-4 shrink-0 text-emerald-500" />
            <span>Szerkesztő homokozó</span>
          </span>
          <span className="rounded-md bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-300">
            Műhely
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectGlossary()
            onCloseMobile()
          }}
          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
            activeView === 'glossary'
              ? darkMode
                ? 'bg-violet-500/15 text-violet-300 ring-1 ring-violet-500/35'
                : 'bg-violet-50 text-violet-900 ring-1 ring-violet-300/80 shadow-xs'
              : darkMode
                ? 'text-slate-300 hover:bg-slate-800/80'
                : 'text-slate-700 hover:bg-stone-200/60'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <BookOpenText className="h-4 w-4 shrink-0 text-violet-500" />
            <span>Fogalomgyűjtemény</span>
          </span>
          <span className="rounded-md bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-bold text-violet-700 dark:text-violet-300">
            {GLOSSARY_ENTRIES.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            onSelectGames()
            onCloseMobile()
          }}
          className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition-all ${
            activeView === 'games'
              ? darkMode
                ? 'bg-amber-500/15 text-amber-300 ring-1 ring-amber-500/35'
                : 'bg-amber-50 text-amber-900 ring-1 ring-amber-300/80 shadow-xs'
              : darkMode
                ? 'text-slate-300 hover:bg-slate-800/80'
                : 'text-slate-700 hover:bg-stone-200/60'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Gamepad2 className="h-4 w-4 shrink-0 text-amber-500" />
            <span>Játéksarok</span>
          </span>
          <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
            🏆 {earnedBadgeCount}/{EXPLORER_BADGES.length}
          </span>
        </button>

        <div className="relative pt-0.5">
          <Search
            className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
              darkMode ? 'text-slate-500' : 'text-slate-400'
            }`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Keresés (pl. 8. évf., érettségi)..."
            className={`w-full rounded-xl py-2 pl-9 pr-3 text-xs font-medium outline-none transition-all ${
              darkMode
                ? 'bg-slate-900 text-slate-100 placeholder:text-slate-500 ring-1 ring-slate-800 focus:ring-amber-500/60'
                : 'bg-white text-slate-800 placeholder:text-slate-400 ring-1 ring-stone-200 focus:ring-amber-500'
            }`}
          />
        </div>

        {/* Menu Grouping View Switcher (Évfolyam | Témakör | A–Z) */}
        <div
          role="tablist"
          aria-label="Menü csoportosítási nézet"
          className={`grid grid-cols-3 gap-1 rounded-xl p-1 ${
            darkMode ? 'bg-slate-900 ring-1 ring-slate-800' : 'bg-stone-200/65 ring-1 ring-stone-200'
          }`}
        >
          {(
            [
              { id: 'grade', label: 'Évfolyam', icon: GraduationCap, title: 'Csoportosítás NAT évfolyam szerint' },
              { id: 'topic', label: 'Témakör', icon: Layers, title: 'Csoportosítás geometriai témakör szerint' },
              { id: 'alpha', label: 'A–Z', icon: ArrowDownAZ, title: 'Magyar ábécé sorrend' },
            ] as const
          ).map(({ id, label, icon: Icon, title }) => {
            const active = menuMode === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                title={title}
                onClick={() => setMenuMode(id)}
                className={`flex items-center justify-center gap-1 rounded-lg py-1.5 px-1.5 text-[11px] font-bold transition-all ${
                  active
                    ? darkMode
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'bg-white text-blue-700 shadow-xs ring-1 ring-stone-200/80'
                    : darkMode
                      ? 'text-slate-400 hover:text-slate-200'
                      : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>
      </div>

      {/* Menu Body — Switches cleanly between Grade, Topic, and A–Z views */}
      <nav className="flex-1 overflow-y-auto px-3 pb-4 space-y-4" aria-label="Geometriai leckék menüje">
        {/* VIEW 1: GRADE (NAT ÉVFOLYAMOK) */}
        {menuMode === 'grade' &&
          (groupedByStage.length === 0 ? (
            <div className={`rounded-xl px-3 py-6 text-center text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Nincs találat erre: „{query}”
            </div>
          ) : (
            groupedByStage.map(({ stage, groups }) => {
              const StageIcon = stage.icon
              return (
                <div key={stage.id} className="space-y-2">
                  <div
                    className={`flex items-center justify-between rounded-lg px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider ${
                      stage.id === 'altalanos'
                        ? darkMode
                          ? 'bg-emerald-500/12 text-emerald-300'
                          : 'bg-emerald-50 text-emerald-800'
                        : darkMode
                          ? 'bg-amber-500/12 text-amber-300'
                          : 'bg-amber-50 text-amber-900'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <StageIcon className="h-3.5 w-3.5" />
                      {stage.label}
                    </span>
                    <span>{stage.sub}</span>
                  </div>

                  <div className="space-y-2">
                    {groups.map(({ category, items }) => {
                      const key = `g-${category.id}`
                      const isCollapsed = collapsed[key] && !query.trim()
                      const completedInCat = items.filter((i) => completedIds.includes(i.id)).length
                      return (
                        <div key={category.id} className="space-y-1">
                          <button
                            type="button"
                            onClick={() => toggleGroup(key)}
                            className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition-colors ${
                              darkMode ? 'hover:bg-slate-900' : 'hover:bg-stone-200/50'
                            }`}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <span className={`h-2 w-2 rounded-full shrink-0 ${ACCENT_DOT[category.accent]}`} />
                              <span className={`truncate text-[11px] font-bold ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                                {category.shortTitle}
                              </span>
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <span className={`text-[10px] font-mono-num font-semibold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                                {completedInCat}/{items.length}
                              </span>
                              {isCollapsed ? (
                                <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                              ) : (
                                <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                              )}
                            </div>
                          </button>

                          {!isCollapsed && (
                            <div className="space-y-0.5 pl-1">
                              {items.map((lesson) => renderLessonRow(lesson, lesson.shortTitle, false))}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })
          ))}

        {/* VIEW 2: TOPIC (TÉMAKÖRÖK) */}
        {menuMode === 'topic' &&
          (groupedByTopic.length === 0 ? (
            <div className={`rounded-xl px-3 py-6 text-center text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Nincs találat erre: „{query}”
            </div>
          ) : (
            <div className="space-y-2.5">
              {groupedByTopic.map(({ topic, items }) => {
                const key = `t-${topic.id}`
                const isCollapsed = collapsed[key] && !query.trim()
                const completedInTopic = items.filter((i) => completedIds.includes(i.id)).length
                return (
                  <div key={topic.id} className="space-y-1">
                    <button
                      type="button"
                      onClick={() => toggleGroup(key)}
                      className={`flex w-full items-center justify-between rounded-lg px-2 py-1.5 text-left transition-colors ${
                        darkMode ? 'hover:bg-slate-900' : 'hover:bg-stone-200/50'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`h-2 w-2 rounded-full shrink-0 ${ACCENT_DOT[topic.accent]}`} />
                        <span className={`truncate text-[11px] font-bold ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                          {topic.title}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className={`text-[10px] font-mono-num font-semibold ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                          {completedInTopic}/{items.length}
                        </span>
                        {isCollapsed ? (
                          <ChevronRight className="h-3.5 w-3.5 text-slate-400" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                        )}
                      </div>
                    </button>

                    {!isCollapsed && (
                      <div className="space-y-0.5 pl-1">
                        {items.map((lesson) => renderLessonRow(lesson, lesson.shortTitle, true))}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          ))}

        {/* VIEW 3: ALPHABETICAL (A–Z MAGYAR ÁBÉCÉ) */}
        {menuMode === 'alpha' &&
          (groupedAlpha.length === 0 ? (
            <div className={`rounded-xl px-3 py-6 text-center text-xs ${darkMode ? 'text-slate-500' : 'text-slate-400'}`}>
              Nincs találat erre: „{query}”
            </div>
          ) : (
            <div className="space-y-3">
              {groupedAlpha.map(({ letter, items }) => (
                <div key={letter} className="space-y-1">
                  <div
                    className={`flex items-center gap-2 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider ${
                      darkMode ? 'text-amber-400' : 'text-amber-700'
                    }`}
                  >
                    <span>{letter}</span>
                    <span className={`h-px flex-1 ${darkMode ? 'bg-slate-800' : 'bg-stone-200'}`} />
                  </div>
                  <div className="space-y-0.5">
                    {items.map((lesson) =>
                      renderLessonRow(lesson, getAlphaDisplayLabel(lesson), true)
                    )}
                  </div>
                </div>
              ))}
            </div>
          ))}
      </nav>

      {/* Progress Footer */}
      <div
        className={`border-t p-3.5 ${
          darkMode ? 'border-slate-800 bg-slate-900/50' : 'border-stone-200/80 bg-stone-100/60'
        }`}
      >
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="flex items-center gap-1.5 font-semibold">
            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            Tanulási haladás
          </span>
          <span className="font-mono-num font-bold text-amber-600 dark:text-amber-400">
            {completedIds.length}/{LESSONS.length}
          </span>
        </div>
        <div
          className={`h-2 w-full overflow-hidden rounded-full ${
            darkMode ? 'bg-slate-800' : 'bg-stone-200'
          }`}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-500"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <p className={`mt-1.5 text-[11px] ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          Haladj az 5. osztálytól az érettségiig!
        </p>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden lg:block lg:w-76 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen">
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-80 max-w-[86vw] h-full shadow-2xl">
            {content}
          </aside>
        </div>
      )}
    </>
  )
}
