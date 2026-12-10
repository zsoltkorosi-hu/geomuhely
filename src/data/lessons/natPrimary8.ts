import {
  add,
  clamp,
  clampPoint,
  fmt,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

export const NAT_PRIMARY_8_LESSONS: Lesson[] = [
  // =========================================================================
  // 8. ÉVFOLYAM: A KÖR KERÜLETE, TERÜLETE ÉS A π FELFEDEZÉSE
  // =========================================================================
  {
    id: 'circle-area-pi',
    categoryId: 'grade-8',
    title: 'A kör kerülete és területe — Körcikkekből téglalap (r²π)',
    shortTitle: 'Kör kerülete & területe (π)',
    subtitle: 'Szeleteld fel a kört egyre több körcikkre, és figyeld meg, hogyan lesz belőle r × rπ téglalap!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Növeld a szeletek számát a csúszkával (n = 4 → 32)! A kör felét arany, felét kék szeletekre vágva és egymásba fésülve egy olyan alakzatot kapsz, amely egyre pontosabban r magas és rπ széles téglalap.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      RHandle: { x: 255, y: 215 },
    },
    controlPoints: [
      {
        id: 'RHandle',
        label: 'R',
        hint: 'Húzd jobbra-balra az R pontot a kör sugarának változtatásához!',
        constrain: (p) => ({
          x: clamp(p.x, 200, 275),
          y: 215,
        }),
      },
    ],
    extraSlider: {
      label: 'Körcikkek száma (n)',
      min: 6,
      max: 32,
      step: 2,
      defaultValue: 12,
      formatValue: (v) => `${v} szelet`,
    },
    steps: [
      {
        title: 'Az r sugarú kör kerülete (K = 2rπ)',
        description:
          'Minden kör kerülete és átmérője ugyanabban az állandó $\\pi \\approx 3{,}1416$ arányban áll: $K = d \\cdot \\pi = 2r\\pi$. Ezért a félkör ívének hossza pontosan $r\\pi$!',
        math: 'K = 2r\\pi, \\qquad \\text{Félkör íve} = r\\pi',
      },
      {
        title: 'Felvágás n egyenlő körcikkre (kék és arany fél)',
        description:
          'Osszuk fel a kört $n$ darab egyforma „pizzaszeletre” (körcikkre) — a felső fél $n/2$ szelete legyen arany, az alsó fél $n/2$ szelete pedig kék!',
      },
      {
        title: 'Összefésülés téglalappá: T = r · (rπ) = r²π',
        description:
          'Jobb oldalon egymásba fésüljük az arany és kék körcikkeket! Minél nagyobbra állítod a csúszkán $n$-t, a hullámos szél annál inkább kiegyenesedik egy $r$ magas és $r\\pi$ széles téglalappá!',
        math: 'T_{\\text{kör}} = r \\cdot (r\\pi) = r^2 \\pi',
        tip: 'Húzd a szeletek számát 6-ról 32-re, és nézd meg, milyen gyorsan téglalappá simul az alakzat!',
      },
    ],
    buildScene: (pts, nVal) => {
      const center: Vec2 = { x: 150, y: 215 }
      const r = clamp(pts.RHandle.x - center.x, 50, 125)
      const n = clamp(Math.round(nVal || 12), 6, 32)
      const half = n / 2
      const dTheta = (2 * Math.PI) / n
      const chord = 2 * r * Math.sin(dTheta / 2)
      const h = r * Math.cos(dTheta / 2)

      const unitScale = 5 / 105
      const rU = r * unitScale
      const circU = 2 * rU * Math.PI
      const areaU = rU * rU * Math.PI

      const elements: SceneElement[] = [
        // Step 0: Base circle + radius handle
        {
          kind: 'circle',
          id: 'main-circ',
          center,
          r,
          step: 0,
          style: 'primary',
          width: 2.4,
          fill: 'rgba(37, 99, 235, 0.06)',
        },
        // Step 1: Slices inside the circle
        ...Array.from({ length: n }, (_, i) => {
          const a1 = i * dTheta
          const a2 = (i + 1) * dTheta
          const isTop = i >= half
          return {
            kind: 'arc' as const,
            id: `slice-${i}`,
            center,
            r,
            startAngle: a1,
            endAngle: a2,
            ccw: false,
            closed: true,
            step: 1,
            style: isTop ? ('gold' as const) : ('primary' as const),
            width: 1.2,
            fill: isTop ? 'rgba(217, 119, 6, 0.28)' : 'rgba(37, 99, 235, 0.24)',
          }
        }),
        {
          kind: 'segment',
          id: 'seg-r',
          a: center,
          b: { x: center.x + r, y: center.y },
          step: 0,
          style: 'crimson',
          width: 2.8,
          label: `r = ${fmt(rU)}`,
          labelOffset: { x: 0, y: -16 },
        },
        { kind: 'point', id: 'pt-O', p: center, step: 0, style: 'primary', radius: 4 },
        {
          kind: 'point',
          id: 'pt-R',
          p: { x: center.x + r, y: center.y },
          step: 0,
          label: 'R',
          labelOffset: { x: 14, y: 16 },
          style: 'crimson',
          draggableId: 'RHandle',
        },
      ]

      // Step 2: Interlocked wedges on the right forming an ~rπ × r parallelogram/rectangle!
      const rectX0 = 330
      const rectYTop = 215 - r / 2
      const rectYBot = 215 + r / 2
      const maxWidth = 335
      const scaleW = Math.min(1, maxWidth / (half * chord + chord / 2))
      const wStep = chord * scaleW
      const rScaled = r * scaleW
      const hScaled = h * scaleW
      const yTopS = 215 - hScaled / 2
      const yBotS = 215 + hScaled / 2

      // Gold wedges pointing down (arc on top)
      for (let i = 0; i < half; i++) {
        const apex: Vec2 = { x: rectX0 + (i + 0.5) * wStep, y: yBotS }
        const startA = -Math.PI / 2 - dTheta / 2
        const endA = -Math.PI / 2 + dTheta / 2
        elements.push({
          kind: 'arc',
          id: `unroll-gold-${i}`,
          center: apex,
          r: rScaled,
          startAngle: startA,
          endAngle: endA,
          ccw: false,
          closed: true,
          step: 2,
          style: 'gold',
          width: 1.2,
          fill: 'rgba(217, 119, 6, 0.34)',
        })
      }
      // Blue wedges pointing up (arc on bottom), shifted by wStep/2
      for (let i = 0; i < half; i++) {
        const apex: Vec2 = { x: rectX0 + (i + 1) * wStep, y: yTopS }
        const startA = Math.PI / 2 - dTheta / 2
        const endA = Math.PI / 2 + dTheta / 2
        elements.push({
          kind: 'arc',
          id: `unroll-blue-${i}`,
          center: apex,
          r: rScaled,
          startAngle: startA,
          endAngle: endA,
          ccw: false,
          closed: true,
          step: 2,
          style: 'primary',
          width: 1.2,
          fill: 'rgba(37, 99, 235, 0.28)',
        })
      }

      // Dimension callouts around unrolled rectangle
      const totalW = half * wStep
      elements.push(
        {
          kind: 'segment',
          id: 'dim-top',
          a: { x: rectX0, y: rectYTop - 28 },
          b: { x: rectX0 + totalW, y: rectYTop - 28 },
          step: 2,
          style: 'gold',
          width: 2.2,
          label: `≈ r·π = ${fmt(rU * Math.PI)}`,
          labelOffset: { x: 0, y: -16 },
        },
        {
          kind: 'segment',
          id: 'dim-left',
          a: { x: rectX0 - 16, y: yTopS },
          b: { x: rectX0 - 16, y: yBotS },
          step: 2,
          style: 'crimson',
          width: 2.2,
          label: `r`,
          labelOffset: { x: -16, y: 0 },
        },
        {
          kind: 'text',
          id: 'lbl-area-eq',
          p: { x: rectX0 + totalW / 2, y: rectYBot + 48 },
          text: `T ≈ r · (r·π) = r²·π = ${fmt(areaU)}`,
          step: 2,
          style: 'emerald',
          size: 13.5,
        }
      )

      return {
        elements,
        measurements: [
          { label: 'Sugár (r)', value: fmt(rU), accent: 'crimson' },
          { label: 'Kerület (2rπ)', value: fmt(circU), accent: 'blue' },
          { label: 'Félkör íve (rπ)', value: fmt(rU * Math.PI), accent: 'gold' },
          { label: 'Terület (r²π)', value: fmt(areaU), accent: 'emerald' },
        ],
      }
    },
    proofIntro:
      'Honnan jön az $r^2\\pi$ képlet? Már az ókori görögök és Kepler is a végtelen sok keskeny szeletre vágás ötletével bizonyították!',
    proofSteps: [
      {
        title: '1. A két fél kerülete adja a téglalap két hosszabb oldalát',
        explanation:
          'A kör teljes kerülete $2r\\pi$. A felső $n/2$ arany szelet íveinek összege pontosan a kerület fele ($r\\pi$), az alsó kék szeletek íveinek összege szintén $r\\pi$.',
        math: '\\text{Szélesség} \\longrightarrow \\frac{2r\\pi}{2} = r\\pi',
        relatedStep: 2,
      },
      {
        title: '2. Határértékben tökéletes téglalap',
        explanation:
          'Ahogy $n \\to \\infty$, a szeletek oldala függőlegessé válik (magassága $r$), a hullámos szél pedig egyenes szakasszá simul. A téglalap területe:',
        math: 'T = \\text{szélesség} \\cdot \\text{magasság} = (r\\pi) \\cdot r = r^2\\pi',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Mivel a felszeletelés és átrendezés nem változtatja meg a területet, minden $r$ sugarú kör területe pontosan $T = r^2\\pi$.',
    funFacts: [
      {
        title: 'A π végtelen tizedestört',
        body: 'A π irracionális szám (3,1415926535...), tizedesjegyei sosem ismétlődnek periodikusan — ma már több mint 100 billió jegyét ismerjük!',
      },
    ],
    tryItPrompts: [
      'Állítsd a körcikkek számát 6-ról 32-re! Láthatóan kisimul a felső és alsó szél!',
      'Duplázd meg a sugarat az R ponttal: hányszorosára nő a kerület, és hányszorosára a terület?',
    ],
    quiz: [
      {
        question: 'Ha egy kör sugarát 3-szorosára növeljük, hányszorosára nő a területe?',
        options: ['3-szorosára', '6-szorosára', '9-szeresére', '3π-szeresére'],
        correctIndex: 2,
        explanation: 'A terület T = r²π négyzetesen függ a sugártól: (3r)²π = 9 · r²π, tehát 9-szeresére nő!',
      },
    ],
  },

  // =========================================================================
  // 8. ÉVFOLYAM: KÖZÉPPONTOS HASONLÓSÁG (λ ÉS TERÜLETARÁNY λ²)
  // =========================================================================
  {
    id: 'homothety',
    categoryId: 'grade-8',
    title: 'Középpontos hasonlóság — Nagyítás, kicsinyítés (λ és λ²)',
    shortTitle: 'Középpontos hasonlóság (λ)',
    subtitle: 'Hogyan hat a λ arányszám az oldalakra, a kerületre és a területre (még negatív λ esetén is)?',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Állítsd a λ hasonlósági arányt a csúszkával −1,5 és +2,0 között, és mozgasd az O középpontot! Látni fogod, hogy az oldalak |λ|-szorosára, a terület viszont λ²-szeresére változik!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 130, y: 265 },
      A: { x: 250, y: 295 },
      B: { x: 355, y: 295 },
      C: { x: 285, y: 190 },
    },
    controlPoints: [
      { id: 'O', label: 'O', hint: 'Húzd az O hasonlósági középpontot!', constrain: (p) => clampPoint(p, 55, 645, 55, 380) },
      { id: 'A', label: 'A', constrain: (p) => clampPoint(p, 150, 480, 120, 360) },
      { id: 'C', label: 'C', constrain: (p) => clampPoint(p, 150, 480, 95, 340) },
    ],
    extraSlider: {
      label: 'Hasonlóság aránya (λ)',
      min: -15,
      max: 20,
      step: 1,
      defaultValue: 16,
      formatValue: (v) => `λ = ${fmt(v / 10, 1)}`,
    },
    steps: [
      {
        title: 'Az O középpont és az eredeti ABC háromszög',
        description:
          'Veszünk egy $O$ hasonlósági középpontot és egy $ABC$ háromszöget. Minden csúcson át félegyenest (sugarat) indítunk $O$-ból!',
      },
      {
        title: 'A csúcsok λ-szoros képe (OA’ = λ · OA)',
        description:
          'Minden csúcs $O$-tól mért távolságát megszorozzuk $\\lambda$-val! Ha $\\lambda > 1$: nagyítás; ha $0 < \\lambda < 1$: kicsinyítés; ha $\\lambda < 0$: az $O$ túloldalára, fejjel lefelé kerül a kép!',
        math: '\\overrightarrow{OA’} = \\lambda \\cdot \\overrightarrow{OA}',
        tip: 'Próbáld ki a csúszkán λ = −1,0-t: ekkor pontosan az O pontra való középpontos tükrözést kapod!',
      },
      {
        title: 'Oldalarány |λ|, területarány λ²!',
        description:
          'A kép oldalai párhuzamosak az eredetivel és $|\\lambda|$-szorosak, a szögek változatlanok, a **terület** azonban a négyzettel, vagyis $\\lambda^2$-szeresére változik!',
        math: '\\frac{a’}{a} = |\\lambda|, \\qquad \\frac{T’}{T} = \\lambda^2',
      },
    ],
    buildScene: (pts, rawLambda) => {
      const O = pts.O
      const A = pts.A
      const B = pts.B
      const C = pts.C
      const lam = (rawLambda === 0 ? 1 : rawLambda) / 10

      const mapPt = (p: Vec2): Vec2 => add(O, scale(sub(p, O), lam))
      const A2 = mapPt(A)
      const B2 = mapPt(B)
      const C2 = mapPt(C)

      const area = (p1: Vec2, p2: Vec2, p3: Vec2) =>
        Math.abs((p1.x * (p2.y - p3.y) + p2.x * (p3.y - p1.y) + p3.x * (p1.y - p2.y)) / 2)

      const unitScale = 10 / 120
      const t1 = area(A, B, C) * unitScale * unitScale
      const t2 = area(A2, B2, C2) * unitScale * unitScale

      const elements: SceneElement[] = [
        // Step 0: Rays & original triangle
        { kind: 'line', id: 'ray-A', a: O, b: A, step: 0, style: 'construction', width: 1.3 },
        { kind: 'line', id: 'ray-B', a: O, b: B, step: 0, style: 'construction', width: 1.3 },
        { kind: 'line', id: 'ray-C', a: O, b: C, step: 0, style: 'construction', width: 1.3 },
        { kind: 'polygon', id: 'tri-orig', points: [A, B, C], step: 0, style: 'primary', width: 2.5, fill: 'rgba(37, 99, 235, 0.16)' },
        { kind: 'point', id: 'pt-O', p: O, step: 0, label: 'O', labelOffset: { x: -16, y: 0 }, style: 'violet', draggableId: 'O' },
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: { x: -14, y: 16 }, style: 'crimson', draggableId: 'A' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: 14, y: 16 }, style: 'primary' },
        { kind: 'point', id: 'pt-C', p: C, step: 0, label: 'C', labelOffset: { x: 0, y: -16 }, style: 'crimson', draggableId: 'C' },

        // Step 1-2: Image triangle A'B'C'
        { kind: 'polygon', id: 'tri-img', points: [A2, B2, C2], step: 1, style: 'gold', width: 2.6, fill: 'rgba(217, 119, 6, 0.16)' },
        { kind: 'point', id: 'pt-A2', p: A2, step: 1, label: "A'", labelOffset: { x: -14, y: 16 }, style: 'gold' },
        { kind: 'point', id: 'pt-B2', p: B2, step: 1, label: "B'", labelOffset: { x: 14, y: 16 }, style: 'gold' },
        { kind: 'point', id: 'pt-C2', p: C2, step: 1, label: "C'", labelOffset: { x: 0, y: -16 }, style: 'gold' },
      ]

      return {
        elements,
        measurements: [
          { label: 'Arányszám (λ)', value: fmt(lam, 1), accent: 'violet' },
          { label: 'Oldalarány (|λ|)', value: `${fmt(Math.abs(lam), 2)}×`, accent: 'gold' },
          { label: 'Területarány (λ²)', value: `${fmt(lam * lam, 2)}×`, accent: 'emerald' },
          { label: 'T / T’ terület', value: `${fmt(t1, 1)} → ${fmt(t2, 1)}`, accent: 'blue' },
        ],
      }
    },
    proofIntro:
      'A középpontos hasonlóság magyarázza meg a térképek méretarányát, a projektor képét, és azt is, miért nő négyzetesen a terület!',
    proofSteps: [
      {
        title: '1. Párhuzamos oldalak és |λ| arány',
        explanation:
          'A párhuzamos szelők tételének megfordítása miatt $A’B’ \\parallel AB$, és $A’B’ = |\\lambda| \\cdot AB$. Ugyanez igaz a másik két oldalra és a magasságra is ($m’ = |\\lambda| \\cdot m$).',
        math: 'a’ = |\\lambda| \\cdot a, \\qquad m’ = |\\lambda| \\cdot m',
        relatedStep: 2,
      },
      {
        title: '2. Miért λ² a területek aránya?',
        explanation:
          'Mivel a területben az alap ÉS a magasság is $|\\lambda|$-szorosára változik, a szorzatban $\\lambda^2$ jelenik meg:',
        math: 'T’ = \\frac{a’ \\cdot m’}{2} = \\frac{(|\\lambda|a)(|\\lambda|m)}{2} = \\lambda^2 \\cdot T',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Hasonló síkidomok kerületének aránya $|\\lambda|$, területének aránya $\\lambda^2$ — térbeli testek térfogatának aránya pedig $|\\lambda|^3$!',
    funFacts: [
      {
        title: 'A 32 cm-es pizza majdnem kétszer akkora, mint a 24 cm-es!',
        body: 'Az átmérők aránya csak 32 / 24 ≈ 1,33, de a területek aránya 1,33² ≈ 1,78 — vagyis majdnem 80%-kal több pizza van rajta!',
      },
    ],
    tryItPrompts: [
      'Állítsd a csúszkát λ = 2,0-ra: pontosan 4-szeresére nő a terület!',
      'Állítsd λ = −1,0-re: a háromszög megfordul az O ponton keresztül!',
    ],
    quiz: [
      {
        question: 'Két hasonló háromszög oldalainak aránya 1 : 3. Ha a kisebbik területe 12 cm², mekkora a nagyobbik területe?',
        options: ['36 cm²', '72 cm²', '108 cm²', '144 cm²'],
        correctIndex: 2,
        explanation: 'A területek aránya λ² = 3² = 9, ezért a nagyobb háromszög területe 12 · 9 = 108 cm².',
      },
    ],
  },

  // =========================================================================
  // 8–11. ÉVFOLYAM: TÉRGEOMETRIA (HENGER, KÚP ÉS GÖMB — ARKHIMÉDÉSZ ARÁNYA 3:2:1)
  // =========================================================================
  {
    id: 'solid-geometry-3d',
    categoryId: 'grade-8',
    title: 'Térgeometria — Henger, gömb és kúp (Arkhimédész 3 : 2 : 1 tétele)',
    shortTitle: 'Térgeometria: Henger, gömb, kúp',
    subtitle: 'Azonos r sugarú és 2r magasságú hengerbe pontosan belefér a gömb — a kúp, a gömb és a henger térfogata 1 : 2 : 3!',
    difficulty: 'Közép',
    durationMin: 7,
    summary:
      'Állítsd a testek r sugarát a csúszkával és hasonlítsd össze egyszerre a kúp, a gömb és a köré írt henger térfogatát és felszínét — Arkhimédész kedvenc tételét, amelyet a sírkövére is felvésetett!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      Tilt: { x: 350, y: 110 },
    },
    controlPoints: [
      {
        id: 'Tilt',
        label: 'Nézet',
        hint: 'Húzd fel-le a Nézet pontot a 3D perspektíva döntéséhez!',
        constrain: (p) => ({
          x: 350,
          y: clamp(p.y, 75, 165),
        }),
      },
    ],
    extraSlider: {
      label: 'Közös sugár (r)',
      min: 20,
      max: 60,
      step: 5,
      defaultValue: 40,
      formatValue: (v) => `r = ${fmt(v / 10, 1)} cm (m = ${fmt((v * 2) / 10, 1)} cm)`,
    },
    steps: [
      {
        title: 'A kúp (r sugár, m = 2r magasság)',
        description:
          'Bal oldalon látod a $r$ alapkör-sugarú, $m = 2r$ magasságú egyenes körkúpot. Minden kúp térfogata pontosan az alapterület és a magasság szorzatának **egyharmada**!',
        math: 'V_{\\text{kúp}} = \\frac{1}{3} r^2\\pi \\cdot (2r) = \\frac{2}{3} r^3\\pi',
      },
      {
        title: 'A gömb (r sugár)',
        description:
          'Középen az azonos $r$ sugarú (tehát $2r$ magas) gömb. Térfogata pontosan kétszerese a kúpénak!',
        math: 'V_{\\text{gömb}} = \\frac{4}{3} r^3\\pi, \\qquad A_{\\text{gömb}} = 4r^2\\pi',
      },
      {
        title: 'A henger (r sugár, m = 2r) és a 1 : 2 : 3 csoda!',
        description:
          'Jobb oldalon a gömböt pontosan magába foglaló henger ($m = 2r$). Ha összeöntöd a kúp és a gömb vizét, hajszálpontosan megtelik vele a henger: $V_{\\text{kúp}} + V_{\\text{gömb}} = V_{\\text{henger}}$!',
        math: 'V_{\\text{kúp}} : V_{\\text{gömb}} : V_{\\text{henger}} = \\frac{2}{3} : \\frac{4}{3} : 2 = 1 : 2 : 3',
      },
    ],
    buildScene: (pts, rSlider) => {
      const rCm = (rSlider || 40) / 10
      const mCm = 2 * rCm
      const rPx = 42 + (rCm - 2) * 10 // 42..82px
      const hPx = rPx * 2
      const tiltRatio = clamp((pts.Tilt.y - 60) / 260, 0.14, 0.42) // Ellipse vertical squash for 3D perspective

      const yCenter = 245
      const yTop = yCenter - hPx / 2
      const yBot = yCenter + hPx / 2

      const cxCone = 135
      const cxSphere = 350
      const cxCyl = 565

      // Helper to approximate an ellipse as a smooth polygon for SceneElement
      const ellipsePts = (cx: number, cy: number, rx: number, ry: number, steps = 40): Vec2[] =>
        Array.from({ length: steps }, (_, i) => {
          const a = (i * 2 * Math.PI) / steps
          return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) }
        })

      const vCone = (2 / 3) * Math.pow(rCm, 3) * Math.PI
      const vSphere = (4 / 3) * Math.pow(rCm, 3) * Math.PI
      const vCyl = 2 * Math.pow(rCm, 3) * Math.PI
      const aSphere = 4 * rCm * rCm * Math.PI

      const ry = rPx * tiltRatio

      const elements: SceneElement[] = [
        // Perspective control point
        {
          kind: 'point',
          id: 'pt-tilt',
          p: { x: 350, y: pts.Tilt.y },
          step: 0,
          label: '3D dőlés',
          labelOffset: { x: 46, y: 0 },
          style: 'crimson',
          draggableId: 'Tilt',
        },

        // STEP 0: CONE (left)
        {
          kind: 'polygon',
          id: 'cone-body',
          points: [
            { x: cxCone, y: yTop },
            { x: cxCone - rPx, y: yBot },
            { x: cxCone + rPx, y: yBot },
          ],
          step: 0,
          style: 'gold',
          width: 2.3,
          fill: 'rgba(217, 119, 6, 0.14)',
        },
        {
          kind: 'polygon',
          id: 'cone-base',
          points: ellipsePts(cxCone, yBot, rPx, ry),
          step: 0,
          style: 'gold',
          width: 2.1,
          fill: 'rgba(217, 119, 6, 0.22)',
        },
        {
          kind: 'segment',
          id: 'cone-axis',
          a: { x: cxCone, y: yTop },
          b: { x: cxCone, y: yBot },
          step: 0,
          style: 'construction',
          width: 1.5,
          label: `m = 2r`,
          labelOffset: { x: 26, y: 0 },
        },
        {
          kind: 'text',
          id: 'lbl-cone',
          p: { x: cxCone, y: yBot + ry + 26 },
          text: '1 rész: Kúp',
          step: 0,
          style: 'gold',
          size: 13.5,
        },

        // STEP 1: SPHERE (center)
        {
          kind: 'circle',
          id: 'sphere-outer',
          center: { x: cxSphere, y: yCenter },
          r: rPx,
          step: 1,
          style: 'emerald',
          width: 2.6,
          fill: 'rgba(5, 150, 105, 0.14)',
        },
        {
          kind: 'polygon',
          id: 'sphere-equator',
          points: ellipsePts(cxSphere, yCenter, rPx, ry),
          step: 1,
          style: 'emerald',
          dashed: true,
          width: 1.7,
          fill: 'rgba(5, 150, 105, 0.08)',
        },
        {
          kind: 'segment',
          id: 'sphere-r',
          a: { x: cxSphere, y: yCenter },
          b: { x: cxSphere + rPx, y: yCenter },
          step: 1,
          style: 'crimson',
          width: 2.2,
          label: `r`,
          labelOffset: { x: 0, y: -13 },
        },
        {
          kind: 'text',
          id: 'lbl-sphere',
          p: { x: cxSphere, y: yBot + ry + 26 },
          text: '2 rész: Gömb',
          step: 1,
          style: 'emerald',
          size: 13.5,
        },

        // STEP 2: CYLINDER (right)
        {
          kind: 'polygon',
          id: 'cyl-body',
          points: [
            { x: cxCyl - rPx, y: yTop },
            { x: cxCyl + rPx, y: yTop },
            { x: cxCyl + rPx, y: yBot },
            { x: cxCyl - rPx, y: yBot },
          ],
          step: 2,
          style: 'primary',
          width: 2.2,
          fill: 'rgba(37, 99, 235, 0.12)',
        },
        {
          kind: 'polygon',
          id: 'cyl-top',
          points: ellipsePts(cxCyl, yTop, rPx, ry),
          step: 2,
          style: 'primary',
          width: 2.1,
          fill: 'rgba(37, 99, 235, 0.2)',
        },
        {
          kind: 'polygon',
          id: 'cyl-bot',
          points: ellipsePts(cxCyl, yBot, rPx, ry),
          step: 2,
          style: 'primary',
          width: 2.1,
          fill: 'rgba(37, 99, 235, 0.14)',
        },
        {
          kind: 'text',
          id: 'lbl-cyl',
          p: { x: cxCyl, y: yBot + ry + 26 },
          text: '3 rész: Henger',
          step: 2,
          style: 'primary',
          size: 13.5,
        },
        // Plus and Equals signs between the solids!
        {
          kind: 'text',
          id: 'sym-plus',
          p: { x: (cxCone + cxSphere) / 2, y: yCenter },
          text: '+',
          step: 2,
          style: 'violet',
          size: 24,
        },
        {
          kind: 'text',
          id: 'sym-eq',
          p: { x: (cxSphere + cxCyl) / 2, y: yCenter },
          text: '=',
          step: 2,
          style: 'violet',
          size: 24,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Kúp V (1 rész)', value: `${fmt(vCone, 1)} cm³`, accent: 'gold' },
          { label: 'Gömb V (2 rész)', value: `${fmt(vSphere, 1)} cm³`, accent: 'emerald' },
          { label: 'Henger V (3 rész)', value: `${fmt(vCyl, 1)} cm³`, accent: 'blue' },
          { label: 'Gömb felszíne (4r²π)', value: `${fmt(aSphere, 1)} cm²`, accent: 'violet' },
          { label: 'Magasság (m = 2r)', value: `${fmt(mCm, 1)} cm`, accent: 'default' },
        ],
      }
    },
    proofIntro:
      'Hogyan igazolta Cavalieri és Arkhimédész integrálszámítás nélkül, hogy a gömb térfogata pontosan a henger térfogatának kétharmada?',
    proofSteps: [
      {
        title: '1. Cavalieri elve: vízszintes szeletek területe',
        explanation:
          'Vágjuk el $h$ magasságban a félgömböt és a hengerből kivágott fordított kúpot! Püthagorasz tétele szerint a gömb $h$ magasságú metszetkörének sugara $\\sqrt{r^2 - h^2}$, területe $(r^2 - h^2)\\pi$.',
        math: 'T_{\\text{gömb}}(h) = (r^2 - h^2)\\pi',
        relatedStep: 1,
      },
      {
        title: '2. A henger mínusz kúp körgyűrűje pontosan ugyanennyi!',
        explanation:
          'A henger körlapjából ($r^2\\pi$) kivonva a fordított kúp $h$ sugarú metszetét ($h^2\\pi$), pontosan $(r^2 - h^2)\\pi$-t kapunk minden magasságban! Tehát a térfogatuk egyenlő:',
        math: 'V_{\\text{gömb}} = V_{\\text{henger}} - V_{\\text{kúp}} = 2r^3\\pi - \\frac{2}{3}r^3\\pi = \\frac{4}{3}r^3\\pi',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A $V_{\\text{kúp}} : V_{\\text{gömb}} : V_{\\text{henger}} = 1 : 2 : 3$ arány egyetlen képpel összeköti a középiskolai térgeometria három legfontosabb forgástestét!',
    funFacts: [
      {
        title: 'Arkhimédész sírköve',
        body: 'Arkhimédész ezt a tételt tartotta élete legnagyobb felfedezésének: végakaratában kérte, hogy a sírkövére egy hengerbe zárt gömböt véssenek!',
      },
    ],
    tryItPrompts: [
      'Ellenőrizd a mérési sávban: add össze a Kúp V és a Gömb V értékét — pontosan a Henger V értékét kapod!',
    ],
    quiz: [
      {
        question: 'Ha egy henger térfogata 90 cm³, mekkora az ugyanilyen alapkörű és magasságú kúp térfogata?',
        options: ['15 cm³', '30 cm³', '45 cm³', '60 cm³'],
        correctIndex: 1,
        explanation: 'A kúp térfogata mindig pontosan egyharmada az azonos alapú és magasságú henger térfogatának: 90 / 3 = 30 cm³.',
      },
    ],
  },
]
