import { ArrowRight, BookOpenText, Box, Search, Sparkles, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import {
  GLOSSARY_CATEGORIES,
  GLOSSARY_ENTRIES,
  type GlossaryCategoryId,
  type GlossaryEntry,
} from '../data/glossary'
import { getLessonById } from '../data/lessons'
import { MathBlock, RichMathText } from './MathText'

interface GlossaryViewProps {
  darkMode: boolean
  completedIds: string[]
  onSelectLesson: (lessonId: string) => void
}

const ACCENT_PILL: Record<'gold' | 'blue' | 'emerald' | 'violet' | 'rose', string> = {
  gold: 'bg-amber-500/15 text-amber-800 dark:text-amber-300 ring-amber-500/30',
  blue: 'bg-blue-500/15 text-blue-800 dark:text-blue-300 ring-blue-500/30',
  emerald: 'bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 ring-emerald-500/30',
  violet: 'bg-violet-500/15 text-violet-800 dark:text-violet-300 ring-violet-500/30',
  rose: 'bg-rose-500/15 text-rose-800 dark:text-rose-300 ring-rose-500/30',
}

function getHungarianBucket(term: string): string {
  const first = term.trim().charAt(0).toUpperCase()
  return first.normalize('NFD').replace(/[\u0300-\u036f]/g, '') || '#'
}

export function GlossaryView({ darkMode, completedIds, onSelectLesson }: GlossaryViewProps) {
  const [query, setQuery] = useState('')
  const [selectedCat, setSelectedCat] = useState<GlossaryCategoryId | 'all'>('all')
  const [selectedLetter, setSelectedLetter] = useState<string | null>(null)

  const sortedEntries = useMemo(
    () => [...GLOSSARY_ENTRIES].sort((a, b) => a.term.localeCompare(b.term, 'hu')),
    []
  )

  const availableLetters = useMemo(() => {
    const set = new Set<string>()
    for (const entry of sortedEntries) {
      if (selectedCat !== 'all' && entry.category !== selectedCat) continue
      set.add(getHungarianBucket(entry.term))
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'hu'))
  }, [sortedEntries, selectedCat])

  const filteredBuckets = useMemo(() => {
    const q = query.trim().toLowerCase()
    const matches = sortedEntries.filter((entry) => {
      if (selectedCat !== 'all' && entry.category !== selectedCat) return false
      if (selectedLetter && getHungarianBucket(entry.term) !== selectedLetter) return false
      if (!q) return true
      const linkedTitles = entry.lessonIds
        .map((id) => getLessonById(id)?.title ?? '')
        .join(' ')
      const hay = `${entry.term} ${entry.symbol ?? ''} ${entry.definition} ${linkedTitles}`.toLowerCase()
      return hay.includes(q)
    })

    const buckets: { letter: string; entries: GlossaryEntry[] }[] = []
    for (const entry of matches) {
      const letter = getHungarianBucket(entry.term)
      const existing = buckets.find((b) => b.letter === letter)
      if (existing) existing.entries.push(entry)
      else buckets.push({ letter, entries: [entry] })
    }
    return buckets
  }, [query, selectedCat, selectedLetter, sortedEntries])

  const totalVisible = filteredBuckets.reduce((sum, b) => sum + b.entries.length, 0)

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 pb-16">
      {/* Header Banner */}
      <header
        className={`rounded-3xl border p-6 sm:p-8 ${
          darkMode
            ? 'border-slate-800 bg-gradient-to-br from-slate-900 via-slate-900 to-violet-950/30'
            : 'border-violet-200/80 bg-gradient-to-br from-white via-[#fcfaf5] to-violet-50/70'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-3xl">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/15 px-3 py-1 text-xs font-bold text-violet-800 dark:text-violet-300 ring-1 ring-violet-500/30">
              <BookOpenText className="h-3.5 w-3.5" />
              Geometriai fogalomtár &amp; definíciók • {GLOSSARY_ENTRIES.length} kulcsfogalom
            </div>
            <h1 className="font-serif-display text-2xl sm:text-4xl font-semibold tracking-tight">
              Fogalomgyűjtemény &amp; Definíciók
            </h1>
            <p className={`text-sm leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-600'}`}>
              Keress rá bármely geometriai fogalomra, jelölésre vagy képletre — és a kártyák alján
              egyetlen kattintással ugorj át a hozzá tartozó <strong>interaktív 2D vagy 3D leckére</strong>!
            </p>
          </div>
          <div
            className={`shrink-0 rounded-2xl border px-4 py-2.5 text-xs font-bold ${
              darkMode
                ? 'border-slate-800 bg-slate-950/60 text-slate-300'
                : 'border-stone-200 bg-white/90 text-slate-700'
            }`}
          >
            <span className="text-violet-600 dark:text-violet-400 text-base font-extrabold mr-1">
              {totalVisible}
            </span>
            / {GLOSSARY_ENTRIES.length} fogalom látható
          </div>
        </div>
      </header>

      {/* Search + Category Filter + A-Z Jump Bar */}
      <section
        className={`rounded-2xl border p-4 space-y-3 ${
          darkMode ? 'border-slate-800 bg-slate-900/75' : 'border-stone-200/90 bg-white shadow-xs'
        }`}
      >
        {/* Search Input */}
        <div className="relative">
          <Search
            className={`pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 ${
              darkMode ? 'text-slate-500' : 'text-slate-400'
            }`}
          />
          <input
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setSelectedLetter(null)
            }}
            placeholder="Keresés fogalomra, képletre vagy tételre (pl. merőleges, Thalész, 180°, felszín, φ)..."
            className={`w-full rounded-xl py-2.5 pl-10 pr-9 text-sm font-medium outline-none transition-all ${
              darkMode
                ? 'bg-slate-950 text-slate-100 placeholder:text-slate-500 ring-1 ring-slate-800 focus:ring-violet-500/60'
                : 'bg-[#faf8f4] text-slate-800 placeholder:text-slate-400 ring-1 ring-stone-200 focus:ring-violet-500'
            }`}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Keresés törlése"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => {
              setSelectedCat('all')
              setSelectedLetter(null)
            }}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              selectedCat === 'all'
                ? 'bg-violet-600 text-white shadow-xs'
                : darkMode
                  ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
            }`}
          >
            Összes ({GLOSSARY_ENTRIES.length})
          </button>
          {GLOSSARY_CATEGORIES.map((cat) => {
            const active = selectedCat === cat.id
            const count = GLOSSARY_ENTRIES.filter((e) => e.category === cat.id).length
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCat(cat.id)
                  setSelectedLetter(null)
                }}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                  active
                    ? 'bg-violet-600 text-white shadow-xs'
                    : darkMode
                      ? 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      : 'bg-stone-100 text-slate-700 hover:bg-stone-200'
                }`}
              >
                {cat.label} ({count})
              </button>
            )
          })}
        </div>

        {/* Hungarian A–Z Quick Filter Bar */}
        <div className="flex flex-wrap items-center gap-1 pt-1 border-t border-stone-200/70 dark:border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedLetter(null)}
            className={`rounded-lg px-2 py-1 text-[11px] font-extrabold transition-colors ${
              selectedLetter === null
                ? 'bg-amber-500 text-white'
                : darkMode
                  ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  : 'text-slate-500 hover:bg-stone-100 hover:text-slate-900'
            }`}
          >
            A–Z
          </button>
          {availableLetters.map((letter) => {
            const active = selectedLetter === letter
            return (
              <button
                key={letter}
                type="button"
                onClick={() => setSelectedLetter(active ? null : letter)}
                className={`min-w-[26px] rounded-lg px-1.5 py-1 text-[11px] font-extrabold transition-colors ${
                  active
                    ? 'bg-amber-500 text-white'
                    : darkMode
                      ? 'text-slate-300 hover:bg-slate-800'
                      : 'text-slate-700 hover:bg-stone-100'
                }`}
              >
                {letter}
              </button>
            )
          })}
        </div>
      </section>

      {/* Alphabetical Glossary Cards */}
      {filteredBuckets.length === 0 ? (
        <div
          className={`rounded-2xl border p-10 text-center space-y-2 ${
            darkMode ? 'border-slate-800 bg-slate-900/50 text-slate-400' : 'border-stone-200 bg-white text-slate-500'
          }`}
        >
          <p className="text-sm font-semibold">Nincs találat a megadott szűrőre.</p>
          <button
            type="button"
            onClick={() => {
              setQuery('')
              setSelectedCat('all')
              setSelectedLetter(null)
            }}
            className="rounded-xl bg-violet-600 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-violet-500"
          >
            Szűrők törlése
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredBuckets.map(({ letter, entries }) => (
            <section key={letter} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-xl bg-amber-500/15 text-xs font-extrabold text-amber-700 dark:text-amber-300 ring-1 ring-amber-500/30">
                  {letter}
                </span>
                <div className={`h-px flex-1 ${darkMode ? 'bg-slate-800' : 'bg-stone-200'}`} />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {entries.map((entry) => {
                  const catMeta = GLOSSARY_CATEGORIES.find((c) => c.id === entry.category)
                  return (
                    <article
                      key={entry.id}
                      className={`flex flex-col justify-between rounded-2xl border p-4 sm:p-5 transition-colors ${
                        darkMode
                          ? 'border-slate-800 bg-slate-900/75 hover:border-slate-700'
                          : 'border-stone-200/90 bg-white shadow-xs hover:border-violet-300'
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <h2 className="font-serif-display text-lg font-semibold leading-snug">
                            {entry.term}
                          </h2>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {entry.symbol && (
                              <span
                                className={`rounded-lg px-2 py-0.5 font-mono-num text-[11px] font-bold ${
                                  darkMode
                                    ? 'bg-slate-800 text-amber-300'
                                    : 'bg-amber-50 text-amber-900 ring-1 ring-amber-200/80'
                                }`}
                              >
                                {entry.symbol}
                              </span>
                            )}
                            {catMeta && (
                              <span
                                className={`rounded-full px-2 py-0.5 text-[10px] font-bold ring-1 ${ACCENT_PILL[catMeta.accent]}`}
                              >
                                {catMeta.label}
                              </span>
                            )}
                          </div>
                        </div>

                        <p
                          className={`text-xs sm:text-[13px] leading-relaxed ${
                            darkMode ? 'text-slate-300' : 'text-slate-700'
                          }`}
                        >
                          <RichMathText text={entry.definition} />
                        </p>

                        {entry.formula && (
                          <div
                            className={`overflow-x-auto rounded-xl px-3 py-2 text-xs ${
                              darkMode
                                ? 'bg-slate-950/80 text-slate-100 ring-1 ring-slate-800'
                                : 'bg-[#faf8f4] text-slate-900 ring-1 ring-stone-200/80'
                            }`}
                          >
                            <MathBlock math={entry.formula} />
                          </div>
                        )}
                      </div>

                      {/* Direct Jump Buttons to Related Interactive Lessons */}
                      <div
                        className={`mt-4 pt-3 border-t flex flex-wrap items-center gap-1.5 ${
                          darkMode ? 'border-slate-800/80' : 'border-stone-100'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-slate-400 mr-1">
                          <Sparkles className="h-3 w-3 text-amber-500" />
                          Interaktív lecke:
                        </span>
                        {entry.lessonIds.map((lid) => {
                          const lesson = getLessonById(lid)
                          if (!lesson) return null
                          const done = completedIds.includes(lid)
                          const is3D = lesson.mode === '3d'
                          return (
                            <button
                              key={lid}
                              type="button"
                              onClick={() => onSelectLesson(lid)}
                              className={`group inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-bold transition-all ${
                                darkMode
                                  ? 'bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 ring-1 ring-blue-500/30'
                                  : 'bg-blue-50 text-blue-800 hover:bg-blue-100 ring-1 ring-blue-200/80'
                              }`}
                            >
                              {is3D && <Box className="h-3 w-3 text-violet-500 shrink-0" />}
                              <span>{lesson.shortTitle}</span>
                              {done && (
                                <span className="text-[10px] text-emerald-600 dark:text-emerald-400">✓</span>
                              )}
                              <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                            </button>
                          )
                        })}
                      </div>
                    </article>
                  )
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
