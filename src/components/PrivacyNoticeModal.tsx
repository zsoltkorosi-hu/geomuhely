import { CheckCircle2, Lock, ShieldCheck, Trash2, X } from 'lucide-react'
import { useEffect, useState } from 'react'

interface PrivacyNoticeModalProps {
  open: boolean
  darkMode: boolean
  completedCount: number
  onClose: () => void
  onClearLocalData: () => void
}

export function PrivacyNoticeModal({
  open,
  darkMode,
  completedCount,
  onClose,
  onClearLocalData,
}: PrivacyNoticeModalProps) {
  const [cleared, setCleared] = useState(false)

  useEffect(() => {
    if (!open) {
      setCleared(false)
      return
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="privacy-modal-title"
      onClick={onClose}
    >
      <div
        className={`relative w-full max-w-lg rounded-3xl border p-6 shadow-xl space-y-4 ${
          darkMode
            ? 'border-slate-800 bg-slate-900 text-slate-100'
            : 'border-stone-200 bg-white text-slate-900'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <h2 id="privacy-modal-title" className="font-serif-display text-lg font-semibold">
                Adatvédelem &amp; Impresszum
              </h2>
              <p className={`text-xs ${darkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                GDPR-tiszta, süti- és reklámmentes oktatási környezet
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Ablak bezárása"
            className={`rounded-xl p-1.5 transition-colors ${
              darkMode
                ? 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                : 'text-slate-500 hover:bg-stone-100 hover:text-slate-900'
            }`}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className={`space-y-3 text-xs leading-relaxed ${darkMode ? 'text-slate-300' : 'text-slate-700'}`}>
          <div
            className={`rounded-2xl border p-3.5 space-y-1.5 ${
              darkMode ? 'border-emerald-500/25 bg-emerald-500/10' : 'border-emerald-200 bg-emerald-50/70'
            }`}
          >
            <p className="font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 shrink-0" />
              Nulla külső adatátadás, nulla nyomkövető süti
            </p>
            <p>
              A GeoMűhely kizárólag a böngészőben fut. Nem használ harmadik feles analitikát, reklámsütiket vagy
              külső betűtípus-szervert (Google Fonts): az összes betűtípus, matematikai könyvtár és rajzeszköz helyben
              töltődik be, így kiskorú tanulók személyes adatai (beleértve az IP-címet) sem kerülnek külső félhez.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1">
              Mi tárolódik kizárólag a saját eszközödön?
            </h3>
            <ul className="list-disc pl-4 space-y-1">
              <li>
                <strong>Tanulási haladás</strong> (teljesített leckék azonosítói — jelenleg{' '}
                <strong>{completedCount} db</strong>).
              </li>
              <li>
                <strong>Megjelenítési beállítások</strong> (Világos/Sötét mód és a választott menü csoportosítás).
              </li>
            </ul>
            <p className="mt-1.5">
              Ezek az adatok kizárólag a böngésző helyi tárhelyén (<code>localStorage</code>) maradnak, soha nem
              hagyják el a készüléket, és az alábbi gombbal bármikor azonnal törölhetők.
            </p>
          </div>

          <div className={`border-t pt-3 ${darkMode ? 'border-slate-800' : 'border-stone-200'}`}>
            <h3 className="font-bold text-slate-900 dark:text-slate-100 mb-1">Impresszum</h3>
            <p>
              <strong>GeoMűhely</strong> — Interaktív 2D &amp; 3D Geometriai Oktatóplatform (Magyar NAT 2020, 5–12.
              évfolyam). Oktatási, szemléltetési célú nyílt webalkalmazás.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              onClearLocalData()
              setCleared(true)
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-bold transition-colors ${
              cleared
                ? 'bg-emerald-600 text-white'
                : darkMode
                  ? 'bg-rose-500/15 text-rose-300 hover:bg-rose-500/25'
                  : 'bg-rose-50 text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100'
            }`}
          >
            {cleared ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Helyi adatok törölve
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                Helyi adatok törlése
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 transition-colors"
          >
            Rendben
          </button>
        </div>
      </div>
    </div>
  )
}
