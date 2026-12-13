import {
  ArrowRight,
  Award,
  Box,
  CheckCircle2,
  Compass,
  Gamepad2,
  HelpCircle,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  XCircle,
} from 'lucide-react'
import { useState } from 'react'
import {
  computeEarnedBadgeIds,
  DETECTIVE_RIDDLES,
  EXPLORER_BADGES,
  NET_CHALLENGES,
  scoreAngleGuess,
  type GameStats,
  type NetDiagramKind,
} from '../data/gamesData'
import { classifyAngleHu } from '../data/lessons/natIntroFoundations'
import { buildArcPath } from '../engine/math2d'

interface GamesViewProps {
  darkMode: boolean
  completedLessons: string[]
  completedMissions: string[]
  gameStats: GameStats
  onUpdateGameStats: (updater: (prev: GameStats) => GameStats) => void
  onSelectLesson: (lessonId: string) => void
}

type GameTab = 'angle' | 'detective' | 'net'

const ANGLE_POOL = [25, 35, 45, 60, 75, 90, 110, 125, 135, 150, 165, 180, 210, 225, 250, 270, 300, 320]

function pickAngleRounds(): number[] {
  const pool = [...ANGLE_POOL]
  const picked: number[] = []
  for (let i = 0; i < 5 && pool.length > 0; i++) {
    const idx = Math.floor(Math.random() * pool.length)
    picked.push(pool.splice(idx, 1)[0])
  }
  return picked
}

/** Crisp, colorful 2D SVG unfolded net diagrams for the "Tippelj, mielőtt kihajtod!" game */
function NetPreviewSvg({ kind, darkMode }: { kind: NetDiagramKind; darkMode: boolean }) {
  const bg = darkMode ? '#0f172a' : '#fcfbf8'
  const stroke = darkMode ? '#94a3b8' : '#334155'
  const blue = darkMode ? 'rgba(96, 165, 250, 0.28)' : 'rgba(37, 99, 235, 0.20)'
  const gold = darkMode ? 'rgba(251, 191, 36, 0.28)' : 'rgba(217, 119, 6, 0.22)'
  const emerald = darkMode ? 'rgba(52, 211, 153, 0.28)' : 'rgba(5, 150, 105, 0.22)'
  const violet = darkMode ? 'rgba(167, 139, 250, 0.28)' : 'rgba(124, 58, 237, 0.22)'

  return (
    <svg
      viewBox="0 0 360 220"
      className="w-full max-w-[360px] mx-auto rounded-2xl border border-stone-200 dark:border-slate-800"
      style={{ backgroundColor: bg }}
      role="img"
      aria-label="Kiterített 2D testháló rejtvény"
    >
      {kind === 'cube' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <rect x={155} y={25} width={44} height={44} fill={blue} />
          <rect x={111} y={69} width={44} height={44} fill={gold} />
          <rect x={155} y={69} width={44} height={44} fill={emerald} />
          <rect x={199} y={69} width={44} height={44} fill={gold} />
          <rect x={155} y={113} width={44} height={44} fill={violet} />
          <rect x={155} y={157} width={44} height={44} fill={blue} />
        </g>
      )}

      {kind === 'cuboid' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <rect x={140} y={20} width={76} height={36} fill={blue} />
          <rect x={140} y={56} width={76} height={44} fill={gold} />
          <rect x={104} y={100} width={36} height={44} fill={emerald} />
          <rect x={140} y={100} width={76} height={44} fill={blue} />
          <rect x={216} y={100} width={36} height={44} fill={emerald} />
          <rect x={140} y={144} width={76} height={44} fill={gold} />
        </g>
      )}

      {kind === 'pyramid' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <rect x={148} y={78} width={64} height={64} fill={blue} />
          <polygon points="148,78 212,78 180,18" fill={gold} />
          <polygon points="212,78 212,142 272,110" fill={emerald} />
          <polygon points="148,142 212,142 180,202" fill={gold} />
          <polygon points="148,78 148,142 88,110" fill={violet} />
        </g>
      )}

      {kind === 'cylinder' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <circle cx={180} cy={42} r={28} fill={emerald} />
          <rect x={68} y={70} width={224} height={80} fill={gold} />
          <circle cx={180} cy={178} r={28} fill={emerald} />
        </g>
      )}

      {kind === 'tri-prism' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <rect x={85} y={72} width={62} height={78} fill={gold} />
          <rect x={147} y={72} width={62} height={78} fill={blue} />
          <rect x={209} y={72} width={62} height={78} fill={gold} />
          <polygon points="147,72 209,72 178,22" fill={emerald} />
          <polygon points="147,150 209,150 178,200" fill={emerald} />
        </g>
      )}

      {kind === 'tetrahedron' && (
        <g stroke={stroke} strokeWidth={2} strokeLinejoin="round">
          <polygon points="180,30 132,114 228,114" fill={gold} />
          <polygon points="132,114 228,114 180,198" fill={blue} />
          <polygon points="132,114 84,198 180,198" fill={emerald} />
          <polygon points="228,114 180,198 276,198" fill={violet} />
        </g>
      )}
    </svg>
  )
}

export function GamesView({
  darkMode,
  completedLessons,
  completedMissions,
  gameStats,
  onUpdateGameStats,
  onSelectLesson,
}: GamesViewProps) {
  const [activeTab, setActiveTab] = useState<GameTab>('angle')

  // --- Game 1: Angle Estimator state ---
  const [angleRounds, setAngleRounds] = useState<number[]>(() => pickAngleRounds())
  const [angleIdx, setAngleIdx] = useState(0)
  const [angleGuess, setAngleGuess] = useState(90)
  const [angleSubmitted, setAngleSubmitted] = useState(false)
  const [angleTotalScore, setAngleTotalScore] = useState(0)
  const [angleFinished, setAngleFinished] = useState(false)

  // --- Game 2: Shape Detective state ---
  const [detIdx, setDetIdx] = useState(0)
  const [cluesRevealed, setCluesRevealed] = useState(1)
  const [detPicked, setDetPicked] = useState<number | null>(null)
  const [detScore, setDetScore] = useState(0)
  const [detFinished, setDetFinished] = useState(false)

  // --- Game 3: 3D Net Guesser state ---
  const [netIdx, setNetIdx] = useState(0)
  const [netPicked, setNetPicked] = useState<number | null>(null)
  const [netScore, setNetScore] = useState(0)
  const [netFinished, setNetFinished] = useState(false)

  const earnedBadges = computeEarnedBadgeIds({
    completedLessons,
    completedMissions,
    gameStats,
  })

  // --- Game 1 handlers ---
  const currentTargetAngle = angleRounds[angleIdx] ?? 60
  const currentAngleResult = scoreAngleGuess(currentTargetAngle, angleGuess)

  const handleAngleSubmit = () => {
    if (angleSubmitted) return
    const res = scoreAngleGuess(currentTargetAngle, angleGuess)
    const nextTotal = angleTotalScore + res.points
    setAngleTotalScore(nextTotal)
    setAngleSubmitted(true)
    if (angleIdx === angleRounds.length - 1) {
      setAngleFinished(true)
      onUpdateGameStats((prev) => ({
        ...prev,
        angleBest: Math.max(prev.angleBest, nextTotal),
        gamesPlayed: prev.gamesPlayed + 1,
      }))
    }
  }

  const handleAngleNext = () => {
    setAngleIdx((i) => i + 1)
    setAngleGuess(90)
    setAngleSubmitted(false)
  }

  const handleAngleRestart = () => {
    setAngleRounds(pickAngleRounds())
    setAngleIdx(0)
    setAngleGuess(90)
    setAngleSubmitted(false)
    setAngleTotalScore(0)
    setAngleFinished(false)
  }

  // --- Game 2 handlers ---
  const currentRiddle = DETECTIVE_RIDDLES[detIdx]
  const handleDetectivePick = (optIdx: number) => {
    if (detPicked !== null) return
    setDetPicked(optIdx)
    const earned = optIdx === currentRiddle.correctIndex ? (cluesRevealed === 1 ? 100 : cluesRevealed === 2 ? 70 : 45) : 0
    const nextScore = detScore + earned
    setDetScore(nextScore)
    if (detIdx === DETECTIVE_RIDDLES.length - 1) {
      setDetFinished(true)
      onUpdateGameStats((prev) => ({
        ...prev,
        detectiveBest: Math.max(prev.detectiveBest, nextScore),
        gamesPlayed: prev.gamesPlayed + 1,
      }))
    }
  }

  const handleDetectiveNext = () => {
    setDetIdx((i) => i + 1)
    setCluesRevealed(1)
    setDetPicked(null)
  }

  const handleDetectiveRestart = () => {
    setDetIdx(0)
    setCluesRevealed(1)
    setDetPicked(null)
    setDetScore(0)
    setDetFinished(false)
  }

  // --- Game 3 handlers ---
  const currentNet = NET_CHALLENGES[netIdx]
  const handleNetPick = (optIdx: number) => {
    if (netPicked !== null) return
    setNetPicked(optIdx)
    const earned = optIdx === currentNet.correctIndex ? 100 : 0
    const nextScore = netScore + earned
    setNetScore(nextScore)
    if (netIdx === NET_CHALLENGES.length - 1) {
      setNetFinished(true)
      onUpdateGameStats((prev) => ({
        ...prev,
        netBest: Math.max(prev.netBest, nextScore),
        gamesPlayed: prev.gamesPlayed + 1,
      }))
    }
  }

  const handleNetNext = () => {
    setNetIdx((i) => i + 1)
    setNetPicked(null)
  }

  const handleNetRestart = () => {
    setNetIdx(0)
    setNetPicked(null)
    setNetScore(0)
    setNetFinished(false)
  }

  // SVG math for Angle Estimator
  const O = { x: 180, y: 125 }
  const armR = 92
  const targetRad = (currentTargetAngle * Math.PI) / 180
  const guessRad = (angleGuess * Math.PI) / 180
  const targetTip = { x: O.x + armR * Math.cos(targetRad), y: O.y - armR * Math.sin(targetRad) }
  const guessTip = { x: O.x + armR * Math.cos(guessRad), y: O.y - armR * Math.sin(guessRad) }

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 pb-16">
      {/* Header Banner */}
      <header
        className={`rounded-3xl border p-6 sm:p-8 ${
          darkMode
            ? 'border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/35'
            : 'border-amber-200/90 bg-gradient-to-br from-white via-[#fcfaf5] to-amber-50/80'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 ring-1 ring-amber-500/30">
              <Gamepad2 className="h-3.5 w-3.5" />
              Játékos geometria &amp; gyűjthető jelvények
            </div>
            <h1 className="font-serif-display text-2xl sm:text-4xl font-semibold tracking-tight">
              GeoMűhely Játéksarok &amp; Jelvények
            </h1>
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Teszteld a szemedet a <strong>Szög-saccoló bajnokságban</strong>, nyomozz geometriai alakzatok után a{' '}
              <strong>„Ki vagyok én?”</strong> kvízben, vagy találd ki 2D testhálókból a 3D testeket — és gyűjtsd be mind a{' '}
              <strong>{EXPLORER_BADGES.length} Felfedező Jelvényt</strong>!
            </p>
          </div>
          <div
            className={`shrink-0 rounded-2xl border px-4 py-2.5 text-xs font-bold flex items-center gap-2 ${
              darkMode
                ? 'border-slate-800 bg-slate-950/60 text-slate-200'
                : 'border-stone-200 bg-white/90 text-slate-800'
            }`}
          >
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>
              <strong className="text-amber-600 dark:text-amber-400 text-base">{earnedBadges.length}</strong> /{' '}
              {EXPLORER_BADGES.length} jelvény
            </span>
          </div>
        </div>
      </header>

      {/* Explorer Badges Shelf */}
      <section
        className={`rounded-2xl border p-4 sm:p-5 space-y-3 ${
          darkMode ? 'border-slate-800 bg-slate-900/75' : 'border-stone-200/90 bg-white shadow-xs'
        }`}
      >
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold flex items-center gap-2">
            <Award className="h-4 w-4 text-amber-500" />
            Felfedező Jelvények
          </h2>
          <span className={`text-xs font-semibold ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
            {completedMissions.length} küldetés • {completedLessons.length} lecke • {gameStats.gamesPlayed} lejátszott játék
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
          {EXPLORER_BADGES.map((badge) => {
            const unlocked = earnedBadges.includes(badge.id)
            return (
              <div
                key={badge.id}
                className={`rounded-2xl border p-3 text-center space-y-1 transition-all ${
                  unlocked
                    ? darkMode
                      ? 'border-amber-500/50 bg-amber-500/12 text-amber-100 shadow-xs'
                      : 'border-amber-300 bg-gradient-to-b from-amber-50 to-white text-slate-900 shadow-xs'
                    : darkMode
                      ? 'border-slate-800 bg-slate-950/45 text-slate-500 opacity-75'
                      : 'border-stone-200 bg-stone-50/70 text-slate-500 opacity-80'
                }`}
              >
                <div className={`text-2xl ${unlocked ? '' : 'grayscale opacity-50'}`} aria-hidden="true">
                  {badge.emoji}
                </div>
                <div className="text-xs font-extrabold leading-tight">{badge.title}</div>
                <div className="text-[10px] leading-snug opacity-85">{badge.description}</div>
                {unlocked && (
                  <div className="inline-flex items-center gap-0.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                    <CheckCircle2 className="h-2.5 w-2.5" />
                    Megszerezve
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>

      {/* Game Selector Tabs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {(
          [
            {
              id: 'angle' as const,
              title: 'Szög-saccoló bajnokság',
              sub: `Rekord: ${gameStats.angleBest} / 500 pont`,
              icon: Compass,
            },
            {
              id: 'detective' as const,
              title: '„Ki vagyok én?” Nyomozó',
              sub: `Rekord: ${gameStats.detectiveBest} / 1000 pont`,
              icon: HelpCircle,
            },
            {
              id: 'net' as const,
              title: 'Testháló-kitaláló (2D → 3D)',
              sub: `Rekord: ${gameStats.netBest} / 600 pont`,
              icon: Box,
            },
          ] as const
        ).map(({ id, title, sub, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`flex items-center gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                active
                  ? darkMode
                    ? 'border-amber-500/60 bg-amber-500/15 text-amber-200 ring-1 ring-amber-500/40'
                    : 'border-amber-400 bg-amber-50 text-amber-950 shadow-xs ring-1 ring-amber-300'
                  : darkMode
                    ? 'border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700'
                    : 'border-stone-200 bg-white text-slate-700 hover:border-stone-300'
              }`}
            >
              <div
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                  active
                    ? 'bg-amber-500 text-white'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300'
                      : 'bg-stone-100 text-slate-600'
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-extrabold truncate">{title}</div>
                <div className="text-[11px] font-semibold opacity-75">{sub}</div>
              </div>
            </button>
          )
        })}
      </div>

      {/* ================================================================= */}
      {/* GAME 1: ANGLE ESTIMATOR                                           */}
      {/* ================================================================= */}
      {activeTab === 'angle' && (
        <section
          className={`rounded-3xl border p-5 sm:p-7 space-y-5 ${
            darkMode ? 'border-slate-800 bg-slate-900/80' : 'border-stone-200 bg-white shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-xl font-semibold">
                Szög-saccoló bajnokság — {angleIdx + 1}. / {angleRounds.length}. kör
              </h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Becsüld meg fokra pontosan a kék szöget! Minél közelebb jársz, annál több pontot kapsz (max. 100 pont/kör).
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-amber-500/15 px-3 py-1.5 text-xs font-extrabold text-amber-800 dark:text-amber-300">
                Pontszám: {angleTotalScore} / 500
              </span>
              <button
                type="button"
                onClick={handleAngleRestart}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  darkMode ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Új játék
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            {/* Live Angle SVG */}
            <svg
              viewBox="0 0 360 250"
              className="w-full rounded-2xl border border-stone-200 dark:border-slate-800"
              style={{ backgroundColor: darkMode ? '#0f172a' : '#fcfbf8' }}
              role="img"
              aria-label="Megbecsülendő szög ábra"
            >
              {/* Faint reference crosshair */}
              <line x1={65} y1={O.y} x2={295} y2={O.y} stroke={darkMode ? '#1e293b' : '#e2e8f0'} strokeDasharray="4 4" />
              <line x1={O.x} y1={20} x2={O.x} y2={230} stroke={darkMode ? '#1e293b' : '#e2e8f0'} strokeDasharray="4 4" />

              {/* Target angle filled sector */}
              <path
                d={buildArcPath(O, 48, 0, -targetRad, true, true)}
                fill={darkMode ? 'rgba(96, 165, 250, 0.22)' : 'rgba(29, 78, 216, 0.16)'}
                stroke={darkMode ? '#60a5fa' : '#1d4ed8'}
                strokeWidth={2}
              />

              {/* Fixed ray OA (+x) */}
              <line x1={O.x} y1={O.y} x2={O.x + armR} y2={O.y} stroke={darkMode ? '#60a5fa' : '#1d4ed8'} strokeWidth={3.2} strokeLinecap="round" />
              {/* Target ray OB */}
              <line x1={O.x} y1={O.y} x2={targetTip.x} y2={targetTip.y} stroke={darkMode ? '#60a5fa' : '#1d4ed8'} strokeWidth={3.2} strokeLinecap="round" />

              {/* After submitting, show the kid's guessed ray in dashed amber for instant visual feedback! */}
              {angleSubmitted && (
                <line
                  x1={O.x}
                  y1={O.y}
                  x2={guessTip.x}
                  y2={guessTip.y}
                  stroke="#f59e0b"
                  strokeWidth={2.6}
                  strokeDasharray="6 4"
                  strokeLinecap="round"
                />
              )}

              <circle cx={O.x} cy={O.y} r={5} fill={darkMode ? '#f8fafc' : '#1e293b'} />
              <text
                x={O.x}
                y={24}
                textAnchor="middle"
                fill={darkMode ? '#94a3b8' : '#475569'}
                fontSize="13"
                fontWeight="700"
              >
                {angleSubmitted
                  ? `Valódi szög: ${currentTargetAngle}° (${classifyAngleHu(currentTargetAngle).name})`
                  : `Hány fokos ez a szög? (${classifyAngleHu(currentTargetAngle).name})`}
              </text>
            </svg>

            {/* Controls & Feedback */}
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span>A tipped:</span>
                  <span className="font-mono-num text-xl text-amber-600 dark:text-amber-400">
                    {angleGuess}° ({classifyAngleHu(angleGuess).name})
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={355}
                  step={5}
                  disabled={angleSubmitted}
                  value={angleGuess}
                  onChange={(e) => setAngleGuess(Number(e.target.value))}
                  className="w-full accent-amber-500 cursor-pointer disabled:opacity-60"
                />
                <div className="flex justify-between text-[11px] font-mono-num text-slate-400">
                  <span>5°</span>
                  <span>90°</span>
                  <span>180°</span>
                  <span>270°</span>
                  <span>355°</span>
                </div>
              </div>

              {!angleSubmitted ? (
                <button
                  type="button"
                  onClick={handleAngleSubmit}
                  className="w-full rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white shadow-sm hover:bg-blue-500 transition-colors"
                >
                  Tipp beküldése!
                </button>
              ) : (
                <div
                  className={`rounded-2xl border p-4 space-y-2.5 ${
                    currentAngleResult.points >= 80
                      ? darkMode
                        ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-200'
                        : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                      : darkMode
                        ? 'border-amber-500/40 bg-amber-500/12 text-amber-200'
                        : 'border-amber-300 bg-amber-50 text-amber-900'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold text-sm">
                    <span>{currentAngleResult.verdict}</span>
                    <span className="rounded-lg bg-white/80 dark:bg-slate-900/70 px-2 py-0.5 text-xs">
                      +{currentAngleResult.points} pont
                    </span>
                  </div>
                  <p className="text-xs opacity-90">
                    Valódi érték: <strong>{currentTargetAngle}°</strong> • A tipped: <strong>{angleGuess}°</strong>{' '}
                    (eltérés: <strong>{currentAngleResult.diff}°</strong> — szaggatott narancs vonal).
                  </p>

                  {!angleFinished ? (
                    <button
                      type="button"
                      onClick={handleAngleNext}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500"
                    >
                      Következő szög
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-extrabold flex items-center gap-1">
                        <Sparkles className="h-4 w-4 text-amber-500" />
                        Vége! Összpontszám: {angleTotalScore} / 500 pont!
                      </span>
                      <button
                        type="button"
                        onClick={handleAngleRestart}
                        className="rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-500"
                      >
                        Még egy menet!
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ================================================================= */}
      {/* GAME 2: "KI VAGYOK ÉN?" SHAPE DETECTIVE                           */}
      {/* ================================================================= */}
      {activeTab === 'detective' && currentRiddle && (
        <section
          className={`rounded-3xl border p-5 sm:p-7 space-y-5 ${
            darkMode ? 'border-slate-800 bg-slate-900/80' : 'border-stone-200 bg-white shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-xl font-semibold">
                „Ki vagyok én?” Alakzat-nyomozó — {detIdx + 1}. / {DETECTIVE_RIDDLES.length}. ügy
              </h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                Minél kevesebb nyomból találod ki a titokzatos alakzatot, annál több pontot kapsz (100 / 70 / 45 pont)!
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-violet-500/15 px-3 py-1.5 text-xs font-extrabold text-violet-800 dark:text-violet-300">
                Pontszám: {detScore}
              </span>
              <button
                type="button"
                onClick={handleDetectiveRestart}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  darkMode ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Elölről
              </button>
            </div>
          </div>

          {/* Progressive Clues */}
          <div className="space-y-2.5">
            {currentRiddle.clues.slice(0, cluesRevealed).map((clue, idx) => (
              <div
                key={idx}
                className={`flex items-start gap-2.5 rounded-2xl border p-3.5 text-sm ${
                  darkMode
                    ? 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                    : 'border-amber-200 bg-amber-50/75 text-slate-800'
                }`}
              >
                <Lightbulb className="h-4 w-4 shrink-0 text-amber-500 mt-0.5" />
                <div>
                  <span className="font-extrabold mr-1.5">{idx + 1}. nyom:</span>
                  <span>{clue}</span>
                </div>
              </div>
            ))}

            {cluesRevealed < 3 && detPicked === null && (
              <button
                type="button"
                onClick={() => setCluesRevealed((c) => Math.min(3, c + 1))}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold border transition-colors ${
                  darkMode
                    ? 'border-slate-700 bg-slate-800 text-amber-300 hover:bg-slate-700'
                    : 'border-amber-300 bg-white text-amber-800 hover:bg-amber-50'
                }`}
              >
                <Lightbulb className="h-3.5 w-3.5" />
                Kérek még egy nyomot! ({cluesRevealed}/3)
              </button>
            )}
          </div>

          {/* Answer Options */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {currentRiddle.options.map((opt, idx) => {
              const isCorrect = idx === currentRiddle.correctIndex
              const isPicked = detPicked === idx
              let cls = darkMode
                ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-blue-500'
                : 'border-stone-200 bg-[#faf8f4] text-slate-800 hover:border-blue-400 hover:bg-blue-50/40'
              if (detPicked !== null) {
                if (isCorrect) {
                  cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                } else if (isPicked) {
                  cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                }
              }
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={detPicked !== null}
                  onClick={() => handleDetectivePick(idx)}
                  className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-bold transition-all ${cls}`}
                >
                  <span>{opt}</span>
                  {detPicked !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                  {detPicked !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-rose-500" />}
                </button>
              )
            })}
          </div>

          {detPicked !== null && (
            <div
              className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
                darkMode ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-stone-200 bg-stone-50 text-slate-700'
              }`}
            >
              <p className="leading-relaxed">
                <strong>Magyarázat:</strong> {currentRiddle.explanation}
              </p>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelectLesson(currentRiddle.lessonId)}
                  className="inline-flex items-center gap-1 rounded-xl bg-violet-600/15 px-3 py-2 font-bold text-violet-700 dark:text-violet-300 hover:bg-violet-600/25"
                >
                  Nézd meg a leckében
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
                {!detFinished ? (
                  <button
                    type="button"
                    onClick={handleDetectiveNext}
                    className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 font-bold text-white hover:bg-blue-500"
                  >
                    Következő nyomozás
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleDetectiveRestart}
                    className="rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-500"
                  >
                    Kész ({detScore} pont) • Újra!
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      )}

      {/* ================================================================= */}
      {/* GAME 3: 3D NET GUESSER                                            */}
      {/* ================================================================= */}
      {activeTab === 'net' && currentNet && (
        <section
          className={`rounded-3xl border p-5 sm:p-7 space-y-5 ${
            darkMode ? 'border-slate-800 bg-slate-900/80' : 'border-stone-200 bg-white shadow-sm'
          }`}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-serif-display text-xl font-semibold">
                Tippelj, mielőtt kihajtod! — {netIdx + 1}. / {NET_CHALLENGES.length}. testháló
              </h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-600'}`}>{currentNet.prompt}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="rounded-xl bg-emerald-500/15 px-3 py-1.5 text-xs font-extrabold text-emerald-800 dark:text-emerald-300">
                Pontszám: {netScore} / 600
              </span>
              <button
                type="button"
                onClick={handleNetRestart}
                className={`inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-bold ${
                  darkMode ? 'bg-slate-800 text-slate-200 hover:bg-slate-700' : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Elölről
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <NetPreviewSvg kind={currentNet.netKind} darkMode={darkMode} />

            <div className="space-y-3">
              <div className="grid grid-cols-1 gap-2">
                {currentNet.options.map((opt, idx) => {
                  const isCorrect = idx === currentNet.correctIndex
                  const isPicked = netPicked === idx
                  let cls = darkMode
                    ? 'border-slate-700 bg-slate-800/80 text-slate-200 hover:border-emerald-500'
                    : 'border-stone-200 bg-[#faf8f4] text-slate-800 hover:border-emerald-400 hover:bg-emerald-50/40'
                  if (netPicked !== null) {
                    if (isCorrect) {
                      cls = 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                    } else if (isPicked) {
                      cls = 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                    }
                  }
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={netPicked !== null}
                      onClick={() => handleNetPick(idx)}
                      className={`flex items-center justify-between rounded-2xl border px-4 py-3 text-sm font-bold transition-all ${cls}`}
                    >
                      <span>{opt}</span>
                      {netPicked !== null && isCorrect && <CheckCircle2 className="h-4 w-4 text-emerald-500" />}
                      {netPicked !== null && isPicked && !isCorrect && <XCircle className="h-4 w-4 text-rose-500" />}
                    </button>
                  )
                })}
              </div>

              {netPicked !== null && (
                <div
                  className={`rounded-2xl border p-4 space-y-2.5 text-xs ${
                    darkMode ? 'border-slate-800 bg-slate-950/60 text-slate-300' : 'border-stone-200 bg-stone-50 text-slate-700'
                  }`}
                >
                  <p className="leading-relaxed">
                    <strong>Magyarázat:</strong> {currentNet.explanation}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectLesson(currentNet.lessonId)}
                      className="inline-flex items-center gap-1 rounded-xl bg-violet-600/15 px-3 py-2 font-bold text-violet-700 dark:text-violet-300 hover:bg-violet-600/25"
                    >
                      <Box className="h-3.5 w-3.5" />
                      Próbáld ki 3D-ben!
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                    {!netFinished ? (
                      <button
                        type="button"
                        onClick={handleNetNext}
                        className="inline-flex items-center gap-1 rounded-xl bg-blue-600 px-3.5 py-2 font-bold text-white hover:bg-blue-500"
                      >
                        Következő testháló
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleNetRestart}
                        className="rounded-xl bg-emerald-600 px-3.5 py-2 font-bold text-white hover:bg-emerald-500"
                      >
                        Kész ({netScore} / 600 pont) • Újra!
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}
    </div>
  )
}
