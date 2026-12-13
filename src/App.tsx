import { Compass, Menu, Moon, ShieldCheck, Sun } from 'lucide-react'
import { lazy, Suspense, useEffect, useState } from 'react'
import { HomeView } from './components/HomeView'
import { LessonWorkspace } from './components/LessonWorkspace'
import { PrivacyNoticeModal } from './components/PrivacyNoticeModal'
import { Sidebar } from './components/Sidebar'
import { computeEarnedBadgeIds, EMPTY_GAME_STATS, type GameStats } from './data/gamesData'
import { getLessonById } from './data/lessons'
import {
  clearAllLocalData,
  loadCompletedLessons,
  loadCompletedMissions,
  loadDarkMode,
  loadGameStats,
  saveCompletedLessons,
  saveCompletedMissions,
  saveDarkMode,
  saveGameStats,
} from './services/storage/progressStorage'

const SandboxWorkspace = lazy(() =>
  import('./components/SandboxWorkspace').then((m) => ({ default: m.SandboxWorkspace }))
)
const GlossaryView = lazy(() =>
  import('./components/GlossaryView').then((m) => ({ default: m.GlossaryView }))
)
const GamesView = lazy(() =>
  import('./components/GamesView').then((m) => ({ default: m.GamesView }))
)

type RouteState =
  | { view: 'home'; lessonId: null }
  | { view: 'sandbox'; lessonId: null }
  | { view: 'glossary'; lessonId: null }
  | { view: 'games'; lessonId: null }
  | { view: 'lesson'; lessonId: string }

function readInitialRoute(): RouteState {
  const hash = window.location.hash.replace(/^#/, '').trim()
  if (hash === 'home' || !hash) return { view: 'home', lessonId: null }
  if (hash === 'sandbox') return { view: 'sandbox', lessonId: null }
  if (hash === 'glossary') return { view: 'glossary', lessonId: null }
  if (hash === 'games') return { view: 'games', lessonId: null }
  if (getLessonById(hash)) return { view: 'lesson', lessonId: hash }
  return { view: 'home', lessonId: null }
}

export default function App() {
  const [route, setRoute] = useState<RouteState>(() => readInitialRoute())
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [privacyOpen, setPrivacyOpen] = useState(false)
  const [completedIds, setCompletedIds] = useState<string[]>(() => loadCompletedLessons())
  const [completedMissionIds, setCompletedMissionIds] = useState<string[]>(() =>
    loadCompletedMissions()
  )
  const [gameStats, setGameStats] = useState<GameStats>(() => loadGameStats())
  const [darkMode, setDarkMode] = useState<boolean>(() => loadDarkMode())

  useEffect(() => {
    saveCompletedLessons(completedIds)
  }, [completedIds])

  useEffect(() => {
    saveCompletedMissions(completedMissionIds)
  }, [completedMissionIds])

  useEffect(() => {
    saveGameStats(gameStats)
  }, [gameStats])

  useEffect(() => {
    saveDarkMode(darkMode)
    document.documentElement.classList.toggle('dark', darkMode)
    document.body.classList.toggle('dark-theme', darkMode)
  }, [darkMode])

  useEffect(() => {
    const onHashChange = () => {
      setRoute(readInitialRoute())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const selectLesson = (id: string) => {
    setRoute({ view: 'lesson', lessonId: id })
    window.history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectHome = () => {
    setRoute({ view: 'home', lessonId: null })
    window.history.replaceState(null, '', '#home')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectSandbox = () => {
    setRoute({ view: 'sandbox', lessonId: null })
    window.history.replaceState(null, '', '#sandbox')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectGlossary = () => {
    setRoute({ view: 'glossary', lessonId: null })
    window.history.replaceState(null, '', '#glossary')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const selectGames = () => {
    setRoute({ view: 'games', lessonId: null })
    window.history.replaceState(null, '', '#games')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const markCompleted = (id: string) => {
    setCompletedIds((prev) => (prev.includes(id) ? prev : [...prev, id]))
  }

  const markMissionsCompleted = (keys: string[]) => {
    if (keys.length === 0) return
    setCompletedMissionIds((prev) => {
      const next = new Set(prev)
      let changed = false
      for (const k of keys) {
        if (!next.has(k)) {
          next.add(k)
          changed = true
        }
      }
      return changed ? Array.from(next) : prev
    })
  }

  const handleClearLocalData = () => {
    clearAllLocalData()
    setCompletedIds([])
    setCompletedMissionIds([])
    setGameStats({ ...EMPTY_GAME_STATS })
    setDarkMode(false)
  }

  const earnedBadgeCount = computeEarnedBadgeIds({
    completedLessons: completedIds,
    completedMissions: completedMissionIds,
    gameStats,
  }).length

  const activeLesson =
    route.view === 'lesson' ? getLessonById(route.lessonId) ?? null : null

  return (
    <div
      className={`min-h-screen flex transition-colors ${
        darkMode ? 'bg-[#0e131c] text-slate-100' : 'bg-[#f6f4ef] text-slate-900'
      }`}
    >
      <Sidebar
        activeView={route.view}
        activeLessonId={route.lessonId}
        completedIds={completedIds}
        earnedBadgeCount={earnedBadgeCount}
        darkMode={darkMode}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onSelectHome={selectHome}
        onSelectSandbox={selectSandbox}
        onSelectGlossary={selectGlossary}
        onSelectGames={selectGames}
        onSelectLesson={selectLesson}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Utility Bar */}
        <div
          className={`sticky top-0 z-30 flex items-center justify-between border-b px-4 py-2.5 backdrop-blur-md ${
            darkMode
              ? 'border-slate-800/90 bg-[#0e131c]/85'
              : 'border-stone-200/80 bg-[#f6f4ef]/85'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Témakörök menü megnyitása"
              className={`inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold lg:hidden ${
                darkMode
                  ? 'bg-slate-800 text-slate-200 hover:bg-slate-700'
                  : 'bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-100'
              }`}
            >
              <Menu className="h-4 w-4" />
              Menü
            </button>

            <button
              type="button"
              onClick={selectHome}
              className="flex items-center gap-2 lg:hidden"
            >
              <Compass className="h-4 w-4 text-amber-500" />
              <span className="text-sm font-extrabold">GeoMűhely</span>
            </button>

            <div
              className={`hidden lg:flex items-center gap-2 text-xs font-medium ${
                darkMode ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              <span>
                Magyar NAT szerinti interaktív geometriai műhely • Általános iskola (5–8.) és Középiskola (9–12.)
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setDarkMode((d) => !d)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${
              darkMode
                ? 'bg-slate-800 text-amber-300 hover:bg-slate-700'
                : 'bg-white text-slate-700 ring-1 ring-stone-200 hover:bg-stone-100'
            }`}
            title={darkMode ? 'Világos rajzlap mód' : 'Sötét műhely mód'}
          >
            {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{darkMode ? 'Világos mód' : 'Sötét mód'}</span>
          </button>
        </div>

        {/* Main Content */}
        <main className="flex-1">
          {route.view === 'sandbox' ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-slate-500">
                  Szerkesztő homokozó betöltése...
                </div>
              }
            >
              <SandboxWorkspace darkMode={darkMode} />
            </Suspense>
          ) : route.view === 'glossary' ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-slate-500">
                  Fogalomgyűjtemény betöltése...
                </div>
              }
            >
              <GlossaryView
                darkMode={darkMode}
                completedIds={completedIds}
                onSelectLesson={selectLesson}
              />
            </Suspense>
          ) : route.view === 'games' ? (
            <Suspense
              fallback={
                <div className="mx-auto max-w-6xl px-6 py-16 text-center text-sm text-slate-500">
                  Játéksarok betöltése...
                </div>
              }
            >
              <GamesView
                darkMode={darkMode}
                completedLessons={completedIds}
                completedMissions={completedMissionIds}
                gameStats={gameStats}
                onUpdateGameStats={setGameStats}
                onSelectLesson={selectLesson}
              />
            </Suspense>
          ) : activeLesson ? (
            <LessonWorkspace
              key={activeLesson.id}
              lesson={activeLesson}
              isCompleted={completedIds.includes(activeLesson.id)}
              completedMissionIds={completedMissionIds}
              darkMode={darkMode}
              onMarkCompleted={markCompleted}
              onCompleteMissions={markMissionsCompleted}
              onSelectLesson={selectLesson}
              onSelectHome={selectHome}
            />
          ) : (
            <HomeView
              completedIds={completedIds}
              darkMode={darkMode}
              onSelectLesson={selectLesson}
              onSelectSandbox={selectSandbox}
              onSelectGlossary={selectGlossary}
              onSelectGames={selectGames}
            />
          )}
        </main>

        {/* Minimal Privacy & Impresszum Footer */}
        <footer
          className={`border-t px-4 py-3 text-center text-[11px] flex flex-wrap items-center justify-center gap-x-4 gap-y-1 ${
            darkMode
              ? 'border-slate-800/80 text-slate-500'
              : 'border-stone-200/80 text-slate-500'
          }`}
        >
          <span>GeoMűhely • Magyar NAT 2020 interaktív geometria (5–12. évf.) • 100% süti- és reklámmentes</span>
          <button
            type="button"
            onClick={() => setPrivacyOpen(true)}
            className={`inline-flex items-center gap-1 font-semibold underline-offset-2 hover:underline ${
              darkMode ? 'text-slate-300 hover:text-white' : 'text-slate-700 hover:text-slate-950'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            Adatvédelem &amp; Impresszum
          </button>
        </footer>
      </div>

      <PrivacyNoticeModal
        open={privacyOpen}
        darkMode={darkMode}
        completedCount={completedIds.length}
        onClose={() => setPrivacyOpen(false)}
        onClearLocalData={handleClearLocalData}
      />
    </div>
  )
}
