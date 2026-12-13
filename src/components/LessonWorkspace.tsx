import {
  ArrowLeft,
  ArrowRight,
  Award,
  BookMarked,
  BookOpenCheck,
  CheckCircle2,
  Compass,
  Download,
  Eye,
  EyeOff,
  FileText,
  FlaskConical,
  GraduationCap,
  Grid3X3,
  Hand,
  HelpCircle,
  Layers,
  Lightbulb,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  School,
  SkipBack,
  SkipForward,
  Sparkles,
  Tag,
  XCircle,
} from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { CATEGORIES } from '../data/categories'
import { getLessonById, LESSONS } from '../data/lessons'
import { LESSON_PLAYFUL_GUIDES } from '../data/playfulGuides'
import type { Lesson, Measurement, Vec2 } from '../types/geometry'
import { exportDiagramToPdf, exportDiagramToSvg } from '../utils/exportDiagram'
import { GeometryCanvas } from './GeometryCanvas'
import { LessonPlayfulCard } from './LessonPlayfulCard'
import { MathBlock, RichMathText } from './MathText'
import { Viewport3D } from './Viewport3D'

interface LessonWorkspaceProps {
  lesson: Lesson
  isCompleted: boolean
  completedMissionIds: string[]
  darkMode: boolean
  onMarkCompleted: (id: string) => void
  onCompleteMissions: (keys: string[]) => void
  onSelectLesson: (id: string) => void
  onSelectHome: () => void
}

type TabKey = 'steps' | 'proof' | 'explore' | 'quiz'

const MEASUREMENT_STYLES: Record<NonNullable<Measurement['accent']>, string> = {
  gold: 'border-amber-300/80 bg-amber-50/80 text-amber-900 dark:border-amber-500/35 dark:bg-amber-500/10 dark:text-amber-200',
  blue: 'border-blue-300/80 bg-blue-50/80 text-blue-900 dark:border-blue-500/35 dark:bg-blue-500/10 dark:text-blue-200',
  emerald:
    'border-emerald-300/80 bg-emerald-50/80 text-emerald-900 dark:border-emerald-500/35 dark:bg-emerald-500/10 dark:text-emerald-200',
  violet:
    'border-violet-300/80 bg-violet-50/80 text-violet-900 dark:border-violet-500/35 dark:bg-violet-500/10 dark:text-violet-200',
  crimson:
    'border-rose-300/80 bg-rose-50/80 text-rose-900 dark:border-rose-500/35 dark:bg-rose-500/10 dark:text-rose-200',
  default:
    'border-stone-200 bg-stone-50 text-slate-800 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-200',
}

export function LessonWorkspace({
  lesson,
  isCompleted,
  completedMissionIds,
  darkMode,
  onMarkCompleted,
  onCompleteMissions,
  onSelectLesson,
  onSelectHome,
}: LessonWorkspaceProps) {
  const maxStep = lesson.steps.length - 1
  const canvasSvgRef = useRef<SVGSVGElement | null>(null)

  const [points, setPoints] = useState<Record<string, Vec2>>(lesson.initialPoints)
  const [currentStep, setCurrentStep] = useState<number>(maxStep)
  const [isPlaying, setIsPlaying] = useState<boolean>(false)
  const [extraValue, setExtraValue] = useState<number>(lesson.extraSlider?.defaultValue ?? 0)
  const [hasMovedPoint, setHasMovedPoint] = useState<boolean>(false)
  const [hasMovedSlider, setHasMovedSlider] = useState<boolean>(false)
  const [resetTrigger, setResetTrigger] = useState<number>(0)
  const [showConstruction, setShowConstruction] = useState<boolean>(true)
  const [showLabels, setShowLabels] = useState<boolean>(true)
  const [showGrid, setShowGrid] = useState<boolean>(true)
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false)
  const [exportingPdf, setExportingPdf] = useState<boolean>(false)
  const [activeTab, setActiveTab] = useState<TabKey>('steps')
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({})

  // Lock body scroll & handle Escape / browser fullscreen exit in Fullscreen Canvas mode
  useEffect(() => {
    if (!isFullscreen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false)
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {})
        }
      }
    }
    const onFsChange = () => {
      if (!document.fullscreenElement) {
        // Keep viewport overlay in sync if user exited native browser fullscreen via Esc
        setIsFullscreen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('fullscreenchange', onFsChange)
    }
  }, [isFullscreen])

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev
      if (next) {
        document.documentElement.requestFullscreen?.().catch(() => {})
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {})
      }
      return next
    })
  }

  // Reset state cleanly when switching to a different lesson
  useEffect(() => {
    setPoints(lesson.initialPoints)
    setCurrentStep(lesson.steps.length - 1)
    setIsPlaying(false)
    setExtraValue(lesson.extraSlider?.defaultValue ?? 0)
    setActiveTab('steps')
    setQuizAnswers({})
  }, [lesson])

  // Autoplay step-by-step animation
  useEffect(() => {
    if (!isPlaying) return
    const timer = window.setInterval(() => {
      setCurrentStep((prev) => {
        if (prev >= maxStep) {
          setIsPlaying(false)
          return maxStep
        }
        return prev + 1
      })
    }, 2200)
    return () => window.clearInterval(timer)
  }, [isPlaying, maxStep])

  const category = CATEGORIES.find((c) => c.id === lesson.categoryId)
  const lessonIndex = LESSONS.findIndex((l) => l.id === lesson.id)
  const prevLesson = lessonIndex > 0 ? LESSONS[lessonIndex - 1] : null
  const nextLesson = lessonIndex < LESSONS.length - 1 ? LESSONS[lessonIndex + 1] : null

  const safePoints = useMemo(
    () => ({ ...lesson.initialPoints, ...points }),
    [lesson.initialPoints, points]
  )

  const is3D = lesson.mode === '3d' && Boolean(lesson.buildScene3D)

  const scene2D = useMemo(
    () => (is3D ? { elements: [], measurements: [] } : lesson.buildScene(safePoints, extraValue)),
    [is3D, lesson, safePoints, extraValue]
  )

  const scene3D = useMemo(
    () => (is3D && lesson.buildScene3D ? lesson.buildScene3D(extraValue) : { elements: [], measurements: [] }),
    [is3D, lesson, extraValue]
  )

  const measurements = is3D ? scene3D.measurements : scene2D.measurements
  const playfulGuide = LESSON_PLAYFUL_GUIDES[lesson.id]

  // Live auto-evaluation of interactive hands-on canvas missions
  useEffect(() => {
    if (!playfulGuide) return
    const ctx = {
      points: safePoints,
      extraValue,
      measurements,
      currentStep,
      maxStep,
      hasMovedPoint,
      hasMovedSlider,
    }
    const newlyDone: string[] = []
    for (const mission of playfulGuide.missions) {
      const key = `${lesson.id}:${mission.id}`
      if (!completedMissionIds.includes(key) && mission.check(ctx)) {
        newlyDone.push(key)
      }
    }
    if (newlyDone.length > 0) {
      onCompleteMissions(newlyDone)
    }
  }, [
    playfulGuide,
    lesson.id,
    safePoints,
    extraValue,
    measurements,
    currentStep,
    maxStep,
    hasMovedPoint,
    hasMovedSlider,
    completedMissionIds,
    onCompleteMissions,
  ])

  const handlePointChange = (id: string, nextPos: Vec2) => {
    setHasMovedPoint(true)
    setPoints((prev) => ({ ...prev, [id]: nextPos }))
  }

  const handleResetPoints = () => {
    setPoints(lesson.initialPoints)
    setExtraValue(lesson.extraSlider?.defaultValue ?? 0)
    setResetTrigger((n) => n + 1)
  }

  const handleExportSvg = () => {
    if (!canvasSvgRef.current) return
    exportDiagramToSvg({
      svgElement: canvasSvgRef.current,
      filenameBase: `geomuhely-${lesson.id}`,
      title: lesson.title,
      subtitle: lesson.subtitle,
      badge: lesson.curriculum?.gradeLabel,
      measurements,
      darkMode,
    })
  }

  const handleExportPdf = async () => {
    if (!canvasSvgRef.current || exportingPdf) return
    setExportingPdf(true)
    try {
      await exportDiagramToPdf({
        svgElement: canvasSvgRef.current,
        filenameBase: `geomuhely-${lesson.id}`,
        title: lesson.title,
        subtitle: lesson.subtitle,
        badge: lesson.curriculum
          ? `${lesson.curriculum.gradeLabel}${lesson.curriculum.examTag ? ` • ${lesson.curriculum.examTag}` : ''}`
          : undefined,
        measurements,
        darkMode,
      })
    } finally {
      setExportingPdf(false)
    }
  }

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false)
      return
    }
    if (currentStep >= maxStep) {
      setCurrentStep(0)
    }
    setIsPlaying(true)
  }

  const handleQuizSelect = (qIdx: number, optIdx: number) => {
    const next = { ...quizAnswers, [qIdx]: optIdx }
    setQuizAnswers(next)
    // If all questions in this lesson have been answered correctly, mark lesson completed!
    const allCorrect = lesson.quiz.every((q, idx) => next[idx] === q.correctIndex)
    if (allCorrect) {
      onMarkCompleted(lesson.id)
    }
  }

  const stepData = lesson.steps[currentStep] ?? lesson.steps[0]

  return (
    <div className="mx-auto max-w-6xl px-4 py-5 sm:px-6 lg:px-8 space-y-6 pb-16">
      {/* Breadcrumb & Header */}
      <header className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
            <button
              type="button"
              onClick={onSelectHome}
              className={`hover:underline ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}
            >
              NAT tanterv
            </button>
            <span className="text-slate-400">/</span>
            {lesson.curriculum && (
              <>
                <span
                  className={`inline-flex items-center gap-1 ${
                    lesson.curriculum.stage === 'altalanos'
                      ? 'text-emerald-700 dark:text-emerald-400'
                      : 'text-amber-700 dark:text-amber-400'
                  }`}
                >
                  {lesson.curriculum.stage === 'altalanos' ? (
                    <School className="h-3.5 w-3.5" />
                  ) : (
                    <GraduationCap className="h-3.5 w-3.5" />
                  )}
                  {lesson.curriculum.stage === 'altalanos'
                    ? 'Általános iskola'
                    : 'Középiskola'}
                </span>
                <span className="text-slate-400">/</span>
              </>
            )}
            <span className="text-blue-600 dark:text-blue-400">{category?.gradeBadge ?? category?.title}</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {isCompleted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300 ring-1 ring-emerald-500/30">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Teljesítve
              </span>
            )}
            {lesson.curriculum?.gradeLabel && (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-extrabold ${
                  lesson.curriculum.stage === 'altalanos'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-amber-600 text-white'
                }`}
              >
                {lesson.curriculum.gradeLabel}
              </span>
            )}
            {lesson.curriculum?.examTag && (
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                  darkMode
                    ? 'bg-slate-800 text-slate-200 ring-1 ring-slate-700'
                    : 'bg-white text-slate-700 ring-1 ring-stone-200'
                }`}
              >
                {lesson.curriculum.examTag}
              </span>
            )}
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-bold ${
                darkMode
                  ? 'bg-slate-800 text-slate-300'
                  : 'bg-stone-200/80 text-slate-700'
              }`}
            >
              {lesson.difficulty} • ~{lesson.durationMin} perc
            </span>
          </div>
        </div>

        <div>
          <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold tracking-tight">
            {lesson.title}
          </h1>
          <p
            className={`mt-1 text-sm sm:text-[15px] ${
              darkMode ? 'text-slate-400' : 'text-slate-600'
            }`}
          >
            {lesson.subtitle}
          </p>
        </div>

        {/* NAT Curriculum Guidance Strip */}
        {lesson.curriculum && (
          <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-xs ${
              darkMode
                ? 'border-slate-800 bg-slate-900/75 text-slate-300'
                : 'border-stone-200/90 bg-white/90 text-slate-700'
            }`}
          >
            <div className="flex items-start gap-2.5 leading-relaxed">
              <BookMarked className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <span className="font-extrabold text-slate-900 dark:text-slate-100">
                  Mikor és hogyan tanulják a NAT szerint ({lesson.curriculum.gradeLabel})?{' '}
                </span>
                <span>{lesson.curriculum.natFocus}</span>
              </div>
            </div>

            {lesson.curriculum.prerequisiteIds && lesson.curriculum.prerequisiteIds.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <span className="text-[11px] font-bold text-slate-400">Előzmény:</span>
                {lesson.curriculum.prerequisiteIds.map((pid) => {
                  const prereq = getLessonById(pid)
                  if (!prereq) return null
                  return (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => onSelectLesson(pid)}
                      className={`rounded-lg px-2 py-1 text-[11px] font-bold transition-colors ${
                        darkMode
                          ? 'bg-slate-800 text-blue-300 hover:bg-slate-700'
                          : 'bg-blue-50 text-blue-800 hover:bg-blue-100'
                      }`}
                    >
                      {prereq.shortTitle}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Everyday Real-World Story Hook + Live Auto-Verified Missions */}
      {playfulGuide && (
        <LessonPlayfulCard
          guide={playfulGuide}
          lessonId={lesson.id}
          completedMissionIds={completedMissionIds}
          darkMode={darkMode}
        />
      )}

      {/* Main Interactive Drafting Board Card (supports true Fullscreen mode!) */}
      <section
        className={`overflow-hidden transition-colors ${
          isFullscreen
            ? `fixed inset-0 z-50 flex h-dvh w-screen flex-col ${
                darkMode ? 'bg-slate-950 text-slate-100' : 'bg-[#fcfbf8] text-slate-900'
              }`
            : `rounded-3xl border shadow-sm ${
                darkMode
                  ? 'border-slate-800 bg-slate-900/90'
                  : 'border-stone-200/95 bg-white shadow-stone-900/5'
              }`
        }`}
      >
        {/* Top Canvas Toolbar */}
        <div
          className={`flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-2 border-b px-3 sm:px-4 py-2.5 text-xs shrink-0 ${
            darkMode
              ? 'border-slate-800 bg-slate-950/90'
              : 'border-stone-200/80 bg-[#f9f7f3]'
          }`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {isFullscreen && (
              <span className="font-serif-display text-sm sm:text-base font-bold mr-1 truncate max-w-[260px] sm:max-w-md">
                {lesson.title}
              </span>
            )}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/12 px-2.5 py-1 font-semibold text-rose-700 dark:text-rose-300 ring-1 ring-rose-500/25">
              <Hand className="h-3.5 w-3.5 shrink-0" />
              {is3D ? (
                <span>
                  <strong>3D nézet:</strong> húzd a vásznat bármerre a forgatáshoz!
                </span>
              ) : (
                <span>
                  Húzható pontok:{' '}
                  <strong>{lesson.controlPoints.map((c) => c.label).join(', ')}</strong>
                </span>
              )}
            </span>
          </div>

          <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 sm:pb-0">
            <button
              type="button"
              onClick={() => setShowConstruction((v) => !v)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 min-h-[36px] font-semibold transition-colors ${
                showConstruction
                  ? darkMode
                    ? 'bg-violet-500/20 text-violet-300'
                    : 'bg-violet-100 text-violet-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    : 'bg-stone-200/70 text-slate-500 hover:text-slate-800'
              }`}
              title="Körívek és segédvonalak megjelenítése"
            >
              {showConstruction ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
              Segédvonalak
            </button>

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 min-h-[36px] font-semibold transition-colors ${
                showLabels
                  ? darkMode
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-blue-100 text-blue-800'
                  : darkMode
                    ? 'bg-slate-800 text-slate-400 hover:text-slate-200'
                    : 'bg-stone-200/70 text-slate-500 hover:text-slate-800'
              }`}
            >
              <Tag className="h-3.5 w-3.5" />
              Feliratok
            </button>

            <button
              type="button"
              onClick={() => setShowGrid((v) => !v)}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 min-h-[36px] font-semibold transition-colors ${
                showGrid
                  ? darkMode
                    ? 'bg-slate-700 text-slate-200'
                    : 'bg-stone-200 text-slate-800'
                  : darkMode
                    ? 'bg-slate-800/60 text-slate-500'
                    : 'bg-stone-100 text-slate-400'
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
              Rács
            </button>

            <button
              type="button"
              onClick={handleResetPoints}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-2.5 py-2 min-h-[36px] font-semibold transition-colors ${
                darkMode
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-stone-200/70 text-slate-700 hover:bg-stone-300/70'
              }`}
              title="Pontok visszaállítása alaphelyzetbe"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Alaphelyzet
            </button>

            <button
              type="button"
              onClick={handleExportSvg}
              className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[36px] font-bold transition-colors ${
                darkMode
                  ? 'bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30'
                  : 'bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200 hover:bg-emerald-100'
              }`}
              title="Ábra mentése vektoros SVG fájlként"
            >
              <Download className="h-3.5 w-3.5" />
              SVG
            </button>

            <button
              type="button"
              onClick={handleExportPdf}
              disabled={exportingPdf}
              className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-2.5 py-2 min-h-[36px] font-bold transition-colors disabled:opacity-50 ${
                darkMode
                  ? 'bg-rose-500/20 text-rose-300 hover:bg-rose-500/30'
                  : 'bg-rose-50 text-rose-800 ring-1 ring-rose-200 hover:bg-rose-100'
              }`}
              title="Ábralap exportálása nyomtatható A4 PDF fájlként"
            >
              <FileText className="h-3.5 w-3.5" />
              {exportingPdf ? 'PDF...' : 'PDF'}
            </button>

            <button
              type="button"
              onClick={toggleFullscreen}
              className={`shrink-0 inline-flex items-center gap-1.5 rounded-xl px-3 py-2 min-h-[36px] font-bold transition-colors ${
                isFullscreen
                  ? 'bg-amber-600 text-white hover:bg-amber-500 shadow-xs'
                  : darkMode
                    ? 'bg-blue-600/20 text-blue-300 ring-1 ring-blue-500/35 hover:bg-blue-600/30'
                    : 'bg-blue-600 text-white hover:bg-blue-500 shadow-xs'
              }`}
              title={isFullscreen ? 'Vissza normál nézetbe (Esc)' : 'Vászon megnyitása teljes képernyőn'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  <span>Normál nézet</span>
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  <span>Teljes képernyő</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* SVG Geometry Stage */}
        <div
          className={`relative w-full mx-auto ${
            isFullscreen
              ? 'flex-1 min-h-0'
              : 'min-h-[260px] sm:min-h-0 aspect-[4/3] sm:aspect-[700/430] max-h-[500px]'
          }`}
        >
          {is3D ? (
            <Viewport3D
              viewBox={lesson.viewBox}
              elements={scene3D.elements}
              currentStep={currentStep}
              initialCamera={lesson.initialCamera3D}
              showConstruction={showConstruction}
              showLabels={showLabels}
              showGrid={showGrid}
              darkMode={darkMode}
              interactive={true}
              resetTrigger={resetTrigger}
              svgRefExternal={canvasSvgRef}
            />
          ) : (
            <GeometryCanvas
              viewBox={lesson.viewBox}
              elements={scene2D.elements}
              currentStep={currentStep}
              controlPoints={lesson.controlPoints}
              points={points}
              onPointChange={handlePointChange}
              showConstruction={showConstruction}
              showLabels={showLabels}
              showGrid={showGrid}
              darkMode={darkMode}
              interactive={true}
              resetTrigger={resetTrigger}
              svgRefExternal={canvasSvgRef}
            />
          )}

          {/* Step badge overlay inside corner */}
          <div
            className={`pointer-events-none absolute left-3 top-3 rounded-xl px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
              darkMode
                ? 'bg-slate-950/75 text-slate-200 ring-1 ring-slate-700/80'
                : 'bg-white/88 text-slate-700 ring-1 ring-stone-200/90 shadow-xs'
            }`}
          >
            {currentStep + 1}. / {lesson.steps.length}. lépés
          </div>
        </div>

        {/* Optional Extra Interactive Slider (Spiral depth / Pythagoras morph / n-divisions) */}
        {lesson.extraSlider && (
          <div
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t px-4 py-3 ${
              darkMode
                ? 'border-slate-800 bg-amber-500/8'
                : 'border-amber-200/70 bg-amber-50/60'
            }`}
          >
            <div className="flex items-center gap-2 text-xs font-bold text-amber-800 dark:text-amber-300">
              <Sparkles className="h-4 w-4 shrink-0" />
              <span>{lesson.extraSlider.label}:</span>
              <span className="font-mono-num rounded-md bg-amber-500/15 px-2 py-0.5">
                {lesson.extraSlider.formatValue
                  ? lesson.extraSlider.formatValue(extraValue)
                  : `${extraValue}${lesson.extraSlider.unit ?? ''}`}
              </span>
            </div>
            <input
              type="range"
              min={lesson.extraSlider.min}
              max={lesson.extraSlider.max}
              step={lesson.extraSlider.step}
              value={extraValue}
              onChange={(e) => {
                setHasMovedSlider(true)
                setExtraValue(Number(e.target.value))
              }}
              className="w-full sm:w-64 accent-amber-600 cursor-pointer"
            />
          </div>
        )}

        {/* Step-by-Step Construction Player Bar */}
        <div
          className={`border-t shrink-0 ${
            isFullscreen ? 'px-3 sm:px-4 py-2.5 space-y-2 max-h-[34vh] overflow-y-auto' : 'p-4 space-y-3.5'
          } ${
            darkMode
              ? 'border-slate-800 bg-slate-950/90'
              : 'border-stone-200/85 bg-[#faf8f4]'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Transport Buttons */}
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setCurrentStep(0)
                }}
                disabled={currentStep === 0}
                aria-label="Első lépés"
                className={`rounded-xl p-2 transition-colors disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-white hover:bg-stone-100 text-slate-700 ring-1 ring-stone-200'
                }`}
              >
                <SkipBack className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setCurrentStep((s) => Math.max(0, s - 1))
                }}
                disabled={currentStep === 0}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-white hover:bg-stone-100 text-slate-700 ring-1 ring-stone-200'
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Előző
              </button>

              <button
                type="button"
                onClick={handlePlayToggle}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-bold text-white shadow-xs hover:bg-blue-500 transition-colors"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Szünet
                  </>
                ) : (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    {currentStep === maxStep ? 'Lejátszás elölről' : 'Lejátszás'}
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setCurrentStep((s) => Math.min(maxStep, s + 1))
                }}
                disabled={currentStep === maxStep}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-bold transition-colors disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-white hover:bg-stone-100 text-slate-700 ring-1 ring-stone-200'
                }`}
              >
                Következő
                <ArrowRight className="h-3.5 w-3.5" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setIsPlaying(false)
                  setCurrentStep(maxStep)
                }}
                disabled={currentStep === maxStep}
                aria-label="Teljes ábra"
                className={`rounded-xl p-2 transition-colors disabled:opacity-35 ${
                  darkMode
                    ? 'bg-slate-800 hover:bg-slate-700 text-slate-200'
                    : 'bg-white hover:bg-stone-100 text-slate-700 ring-1 ring-stone-200'
                }`}
              >
                <SkipForward className="h-4 w-4" />
              </button>
            </div>

            {/* Step Pill Scrubber */}
            <div className="flex items-center gap-1.5">
              {lesson.steps.map((st, idx) => {
                const active = idx === currentStep
                const passed = idx < currentStep
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setIsPlaying(false)
                      setCurrentStep(idx)
                    }}
                    title={`${idx + 1}. ${st.title}`}
                    className={`h-8 min-w-8 rounded-lg px-2 text-xs font-mono-num font-bold transition-all ${
                      active
                        ? 'bg-amber-500 text-white shadow-xs scale-105'
                        : passed
                          ? darkMode
                            ? 'bg-blue-500/20 text-blue-300 hover:bg-blue-500/30'
                            : 'bg-blue-100 text-blue-800 hover:bg-blue-200/80'
                          : darkMode
                            ? 'bg-slate-800 text-slate-400 hover:bg-slate-700'
                            : 'bg-stone-200/75 text-slate-600 hover:bg-stone-300/70'
                    }`}
                  >
                    {idx + 1}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Active Step Caption Box */}
          <div
            className={`rounded-2xl border p-3.5 sm:p-4 ${
              darkMode
                ? 'border-slate-800 bg-slate-900/90'
                : 'border-stone-200/90 bg-white'
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-[11px] font-extrabold text-white">
                    {currentStep + 1}
                  </span>
                  <h2 className="text-sm sm:text-base font-bold">{stepData.title}</h2>
                </div>
                <p
                  className={`text-xs sm:text-sm leading-relaxed ${
                    darkMode ? 'text-slate-300' : 'text-slate-600'
                  }`}
                >
                  <RichMathText text={stepData.description} />
                </p>
              </div>
              {stepData.math && (
                <div
                  className={`shrink-0 rounded-xl px-3.5 py-2 text-sm overflow-x-auto ${
                    darkMode
                      ? 'bg-slate-950 text-amber-300 ring-1 ring-slate-800'
                      : 'bg-amber-50/70 text-slate-900 ring-1 ring-amber-200/80'
                  }`}
                >
                  <MathBlock math={stepData.math} />
                </div>
              )}
            </div>
            {stepData.tip && (
              <div
                className={`mt-2.5 flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs ${
                  darkMode
                    ? 'bg-blue-500/10 text-blue-300'
                    : 'bg-blue-50 text-blue-800'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5 shrink-0" />
                <span>{stepData.tip}</span>
              </div>
            )}
          </div>

          {/* Live Measurements Strip */}
          {measurements.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
              {measurements.map((m, i) => {
                const isWide = m.value.length > 14
                return (
                  <div
                    key={i}
                    className={`rounded-xl border px-3 py-2 transition-colors ${
                      isWide ? 'col-span-2 sm:col-span-2 lg:col-span-2' : ''
                    } ${MEASUREMENT_STYLES[m.accent ?? 'default']}`}
                  >
                    <div className="text-[11px] font-semibold opacity-80 truncate">
                      {m.label}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-baseline gap-1.5">
                      <span className="font-mono-num text-sm sm:text-base font-extrabold break-words">
                        {m.value}
                      </span>
                      {m.note && (
                        <span className="text-[11px] font-bold opacity-80">{m.note}</span>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Structured Learning Tabs: Steps | Proof | Explore & Facts | Quiz */}
      <section
        className={`rounded-3xl border overflow-hidden ${
          darkMode
            ? 'border-slate-800 bg-slate-900/80'
            : 'border-stone-200/95 bg-white shadow-xs'
        }`}
      >
        {/* Tab Bar */}
        <div
          className={`flex overflow-x-auto no-scrollbar border-b px-2 pt-2 gap-1 ${
            darkMode ? 'border-slate-800 bg-slate-950/50' : 'border-stone-200/80 bg-[#f9f7f3]'
          }`}
        >
          {(
            [
              { key: 'steps', label: 'Szerkesztés lépései', icon: Layers },
              { key: 'proof', label: 'Közérthető bizonyítás', icon: BookOpenCheck },
              { key: 'explore', label: 'Kísérletezz & Érdekességek', icon: FlaskConical },
              { key: 'quiz', label: `Ellenőrző kvíz (${lesson.quiz.length})`, icon: HelpCircle },
            ] as const
          ).map(({ key, label, icon: Icon }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`flex items-center gap-2 whitespace-nowrap rounded-t-xl px-4 py-2.5 text-xs sm:text-sm font-bold transition-all border-b-2 ${
                  active
                    ? darkMode
                      ? 'border-amber-400 bg-slate-900 text-amber-300'
                      : 'border-amber-500 bg-white text-amber-800'
                    : darkMode
                      ? 'border-transparent text-slate-400 hover:text-slate-200'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Tab Content */}
        <div className="p-5 sm:p-6">
          {/* TAB 1: CONSTRUCTION STEPS */}
          {activeTab === 'steps' && (
            <div className="space-y-3">
              <p className={`text-xs sm:text-sm ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                Kattints bármelyik lépésre, hogy a fenti rajztábla azonnal odaugorjon és kiemelje az új elemeket!
              </p>
              <div className="space-y-2.5">
                {lesson.steps.map((st, idx) => {
                  const isCurrent = idx === currentStep
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setIsPlaying(false)
                        setCurrentStep(idx)
                      }}
                      className={`w-full rounded-2xl border p-4 text-left transition-all ${
                        isCurrent
                          ? darkMode
                            ? 'border-amber-500/60 bg-amber-500/10 ring-1 ring-amber-500/30'
                            : 'border-amber-400 bg-amber-50/70 ring-1 ring-amber-300/60'
                          : darkMode
                            ? 'border-slate-800 bg-slate-950/40 hover:border-slate-700'
                            : 'border-stone-200/80 bg-[#fcfbf9] hover:border-stone-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold ${
                            isCurrent
                              ? 'bg-amber-500 text-white'
                              : darkMode
                                ? 'bg-slate-800 text-slate-300'
                                : 'bg-stone-200 text-slate-700'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <h3 className="text-sm font-bold">{st.title}</h3>
                            {isCurrent && (
                              <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
                                Aktív lépés
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs sm:text-sm leading-relaxed ${
                              darkMode ? 'text-slate-300' : 'text-slate-600'
                            }`}
                          >
                            <RichMathText text={st.description} />
                          </p>
                          {st.math && (
                            <div
                              className={`inline-block rounded-lg px-2.5 py-1 text-xs sm:text-sm ${
                                darkMode ? 'bg-slate-900 text-amber-300' : 'bg-white text-slate-900 ring-1 ring-stone-200'
                              }`}
                            >
                              <MathBlock math={st.math} />
                            </div>
                          )}
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          {/* TAB 2: PROOF */}
          {activeTab === 'proof' && (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-4 text-sm leading-relaxed ${
                  darkMode
                    ? 'border-blue-500/25 bg-blue-500/10 text-blue-100'
                    : 'border-blue-200 bg-blue-50/70 text-slate-800'
                }`}
              >
                <RichMathText text={lesson.proofIntro} />
              </div>

              <div className="space-y-3.5">
                {lesson.proofSteps.map((ps, idx) => (
                  <div
                    key={idx}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-2.5 ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-stone-200/90 bg-[#fcfbf9]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm sm:text-base font-bold">{ps.title}</h3>
                      {ps.relatedStep !== undefined && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsPlaying(false)
                            setCurrentStep(ps.relatedStep!)
                            window.scrollTo({ top: 0, behavior: 'smooth' })
                          }}
                          className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition-colors ${
                            darkMode
                              ? 'bg-amber-500/15 text-amber-300 hover:bg-amber-500/25'
                              : 'bg-amber-100/80 text-amber-900 hover:bg-amber-200/80'
                          }`}
                        >
                          <Compass className="h-3.5 w-3.5" />
                          Mutasd az ábrán ({ps.relatedStep + 1}. lépés)
                        </button>
                      )}
                    </div>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        darkMode ? 'text-slate-300' : 'text-slate-700'
                      }`}
                    >
                      <RichMathText text={ps.explanation} />
                    </p>
                    {ps.math && (
                      <div
                        className={`rounded-xl px-4 py-2.5 overflow-x-auto text-center ${
                          darkMode
                            ? 'bg-slate-900 text-amber-200 ring-1 ring-slate-800'
                            : 'bg-white text-slate-900 ring-1 ring-stone-200'
                        }`}
                      >
                        <MathBlock math={ps.math} display />
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div
                className={`flex items-start gap-3 rounded-2xl border p-4 ${
                  darkMode
                    ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-100'
                    : 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                }`}
              >
                <Award className="h-5 w-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                <div className="space-y-1 text-xs sm:text-sm leading-relaxed">
                  <div className="font-extrabold uppercase tracking-wider text-[11px] text-emerald-700 dark:text-emerald-300">
                    Q.E.D. — Ezt akartuk bizonyítani
                  </div>
                  <RichMathText text={lesson.proofConclusion} />
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: EXPLORE & FUN FACTS */}
          {activeTab === 'explore' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  <Hand className="h-4 w-4" />
                  Próbáld ki az ábrán!
                </h3>
                <div className="space-y-2.5">
                  {lesson.tryItPrompts.map((prompt, idx) => (
                    <div
                      key={idx}
                      className={`flex items-start gap-3 rounded-2xl border p-4 text-xs sm:text-sm leading-relaxed ${
                        darkMode
                          ? 'border-slate-800 bg-slate-950/50 text-slate-200'
                          : 'border-stone-200 bg-[#fcfbf9] text-slate-700'
                      }`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-rose-500/15 text-xs font-bold text-rose-600 dark:text-rose-400">
                        {idx + 1}
                      </span>
                      <span>{prompt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                  <Sparkles className="h-4 w-4" />
                  Tudtad-e? Érdekességek
                </h3>
                <div className="space-y-2.5">
                  {lesson.funFacts.map((fact, idx) => (
                    <div
                      key={idx}
                      className={`rounded-2xl border p-4 space-y-1.5 ${
                        darkMode
                          ? 'border-amber-500/25 bg-amber-500/8'
                          : 'border-amber-200/80 bg-amber-50/50'
                      }`}
                    >
                      <h4 className="text-sm font-bold">{fact.title}</h4>
                      <p
                        className={`text-xs sm:text-sm leading-relaxed ${
                          darkMode ? 'text-slate-300' : 'text-slate-700'
                        }`}
                      >
                        {fact.body}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: QUIZ */}
          {activeTab === 'quiz' && (
            <div className="space-y-5">
              {lesson.quiz.map((q, qIdx) => {
                const chosen = quizAnswers[qIdx]
                const answered = chosen !== undefined
                const correct = chosen === q.correctIndex

                return (
                  <div
                    key={qIdx}
                    className={`rounded-2xl border p-4 sm:p-5 space-y-3.5 ${
                      darkMode
                        ? 'border-slate-800 bg-slate-950/50'
                        : 'border-stone-200 bg-[#fcfbf9]'
                    }`}
                  >
                    <div className="space-y-2">
                      <div className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                        {qIdx + 1}. kérdés
                      </div>
                      <h3 className="text-sm sm:text-base font-bold leading-snug">
                        {q.question}
                      </h3>
                      {q.math && (
                        <div className="pt-1">
                          <MathBlock math={q.math} />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {q.options.map((opt, optIdx) => {
                        const isPicked = chosen === optIdx
                        const isRightOpt = optIdx === q.correctIndex
                        let btnStyle = darkMode
                          ? 'border-slate-700 bg-slate-900 hover:border-blue-500/60 text-slate-200'
                          : 'border-stone-200 bg-white hover:border-blue-400 text-slate-800'

                        if (answered) {
                          if (isRightOpt) {
                            btnStyle = darkMode
                              ? 'border-emerald-500 bg-emerald-500/15 text-emerald-200'
                              : 'border-emerald-500 bg-emerald-50 text-emerald-900'
                          } else if (isPicked && !isRightOpt) {
                            btnStyle = darkMode
                              ? 'border-rose-500 bg-rose-500/15 text-rose-200'
                              : 'border-rose-500 bg-rose-50 text-rose-900'
                          } else {
                            btnStyle = darkMode
                              ? 'border-slate-800 bg-slate-900/50 text-slate-500'
                              : 'border-stone-200 bg-stone-50 text-slate-400'
                          }
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => handleQuizSelect(qIdx, optIdx)}
                            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-3 text-left text-xs sm:text-sm font-semibold transition-all ${btnStyle}`}
                          >
                            <span>{opt}</span>
                            {answered && isRightOpt && (
                              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                            )}
                            {answered && isPicked && !isRightOpt && (
                              <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                            )}
                          </button>
                        )
                      })}
                    </div>

                    {answered && (
                      <div
                        className={`rounded-xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed ${
                          correct
                            ? darkMode
                              ? 'bg-emerald-500/15 text-emerald-200'
                              : 'bg-emerald-50 text-emerald-900'
                            : darkMode
                              ? 'bg-rose-500/15 text-rose-200'
                              : 'bg-rose-50 text-rose-900'
                        }`}
                      >
                        <strong>{correct ? 'Helyes válasz! ' : 'Majdnem! '}</strong>
                        {q.explanation}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </section>

      {/* Bottom Prev / Next Lesson Footer Navigation */}
      <nav className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
        {prevLesson ? (
          <button
            type="button"
            onClick={() => onSelectLesson(prevLesson.id)}
            className={`flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-left transition-all ${
              darkMode
                ? 'border-slate-800 bg-slate-900 hover:border-slate-700'
                : 'border-stone-200 bg-white hover:border-amber-400'
            }`}
          >
            <ArrowLeft className="h-4 w-4 shrink-0 text-slate-400" />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-400">Előző lecke</div>
              <div className="text-xs sm:text-sm font-bold truncate">{prevLesson.shortTitle}</div>
            </div>
          </button>
        ) : (
          <div className="hidden sm:block" />
        )}

        {nextLesson && (
          <button
            type="button"
            onClick={() => onSelectLesson(nextLesson.id)}
            className={`flex items-center justify-between sm:justify-end gap-2.5 rounded-2xl border px-4 py-3 text-left sm:text-right transition-all ${
              darkMode
                ? 'border-slate-800 bg-slate-900 hover:border-amber-500/60'
                : 'border-stone-200 bg-white hover:border-amber-400'
            }`}
          >
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-slate-400">Következő lecke</div>
              <div className="text-xs sm:text-sm font-bold truncate">{nextLesson.shortTitle}</div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-amber-500" />
          </button>
        )}
      </nav>
    </div>
  )
}
