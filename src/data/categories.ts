import type { Category } from '../types/geometry'

export const CATEGORIES: Category[] = [
  // =========================================================================
  // ÁLTALÁNOS ISKOLA — BEVEZETŐ & FELSŐ TAGOZAT (4–8. ÉVFOLYAM) — 29 lecke
  // =========================================================================
  {
    id: 'grade-intro',
    stage: 'altalanos',
    gradeBadge: 'Bevezető (4–5. évf.)',
    title: 'Bevezető — Geometriai alapfogalmak (Pont, egyenes, szögek, síkidomok)',
    shortTitle: 'Bevezető • Alapfogalmak',
    description:
      'Innen indul a geometria! Pont, egyenes, félegyenes, szakasz, metsző/párhuzamos/merőleges egyenesek, mind a 7 szögfajta 0°–360° szögmérővel, valamint a síkidomok és a konvex–konkáv fogalma.',
    methodology:
      'NAT megközelítés: biztos fogalomalkotás játékos, kézzelfogható felfedezéssel — az egész felső tagozatos és középiskolai geometria szilárd alapja.',
    accent: 'gold',
    badge: '4 lecke',
  },
  {
    id: 'grade-5-6',
    stage: 'altalanos',
    gradeBadge: '5–6. évf.',
    title: '5–6. évfolyam — Szögek, síkidomok (K, T), alapszerkesztések és 3D testhálók',
    shortTitle: '5–6. évf. • Alapok, K/T & 3D',
    description:
      'A felső tagozatos geometria alapjai: szögpárok, háromszög szögösszege, téglalap és négyzet kerülete/területe, tengelyes tükrözés, alapszerkesztések, kocka és téglatest 3D kiteríthető testhálója.',
    methodology:
      'NAT megközelítés: szemléletes tapasztalatszerzés, egységnégyzet-mérés, 3D testháló-hajtogatás és az első pontos körző-vonalzó szerkesztések elsajátítása.',
    accent: 'emerald',
    badge: '9 lecke',
  },
  {
    id: 'grade-7',
    stage: 'altalanos',
    gradeBadge: '7. évf.',
    title: '7. évfolyam — Síkidomok területe, sokszögek és Thalész',
    shortTitle: '7. évf. • Síkidomok & Thalész',
    description:
      'Háromszög, paralelogramma, rombusz, deltoid és trapéz kerülete/területe animált átdarabolással, háromszög-egyenlőtlenség, sokszögek, Thalész-tétel, beírt kör és érintő.',
    methodology:
      'NAT megközelítés: egybevágóság és tengelyes szimmetria alkalmazása, vizuális átdarabolások és az első lépésenkénti geometriai bizonyítások.',
    accent: 'blue',
    badge: '8 lecke',
  },
  {
    id: 'grade-8',
    stage: 'altalanos',
    gradeBadge: '8. évf.',
    title: '8. évfolyam — Püthagorasz, kör, hasonlóság és 3D testek (A, V, kiterítés)',
    shortTitle: '8. évf. • Püthagorasz & 3D',
    description:
      'A felső tagozat csúcspontja: Püthagorasz-tétel, a kör kerülete és területe (π), középpontos hasonlóság (λ, λ²), párhuzamos szelők, téglatest testátló, gúla csillagháló és henger palástjának 3D kiterítése.',
    methodology:
      'NAT megközelítés: területi átdarabolás, arányosság és térbeli felszín/térfogat/testháló szemlélet fejlesztése — teljes felkészülés a középiskolai felvételire.',
    accent: 'rose',
    badge: '8 lecke',
  },

  // =========================================================================
  // KÖZÉPISKOLA (9–12. ÉVFOLYAM) — 16 lecke
  // =========================================================================
  {
    id: 'grade-9-10',
    stage: 'kozepiskola',
    gradeBadge: '9–10. évf.',
    title: '9–10. évfolyam — Euklidész, körgeometria, vektorok és aranymetszés',
    shortTitle: '9–10. évf. • Síkgeometria & vektorok',
    description:
      'Deduktív középiskolai síkgeometria: magasság- és befogótétel, kerületi szögek, húrnégyszögek, Euler-egyenes, síkbeli vektorok és az aranymetszés 4 módszere.',
    methodology:
      'NAT megközelítés: formális geometriai bizonyítások, hasonlósági transzformációk, vektoros gondolkodás és másodfokú egyenletek geometriai alkalmazása.',
    accent: 'gold',
    badge: '9 lecke',
  },
  {
    id: 'grade-10-11',
    stage: 'kozepiskola',
    gradeBadge: '10–11. évf.',
    title: '10–11. évfolyam — Trigonometria és egységkör (Érettségi mag)',
    shortTitle: '10–11. évf. • Trigonometria',
    description:
      'Egységkör 0°–360° között (sin, cos, tan), szinusztétel (2R), koszinusztétel és a trigonometrikus területképlet (½·a·b·sin γ).',
    methodology:
      'NAT megközelítés: szögfüggvények kiterjesztése általános szögekre, általános háromszögek megoldása — a középszintű érettségi központi témaköre.',
    accent: 'violet',
    badge: '4 lecke',
  },
  {
    id: 'grade-11-12',
    stage: 'kozepiskola',
    gradeBadge: '11–12. évf.',
    title: '11–12. évfolyam — Koordinátageometria és 3D kúpszeletek',
    shortTitle: '11–12. évf. • Koordináta & 3D',
    description:
      'Algebra és geometria egyesítése: egyenes egyenlete, kör egyenlete, parabola és 3D kettős kúp síkmetszetei (kör, ellipszis, parabola, hiperbola).',
    methodology:
      'NAT megközelítés: alakzatok leírása egyenletekkel, szintetizáló közép- és emelt szintű érettségi felkészülés.',
    accent: 'blue',
    badge: '4 lecke',
  },
]
