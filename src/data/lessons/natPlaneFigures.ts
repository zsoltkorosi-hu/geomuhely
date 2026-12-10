import {
  add,
  clamp,
  dist,
  fmt,
  lerp,
  mid,
  projectPointToLine,
  scale,
  sub,
} from '../../engine/math2d'
import type { Lesson, SceneElement } from '../../types/geometry'

export const NAT_PLANE_FIGURE_LESSONS: Lesson[] = [
  // =========================================================================
  // 1. TÉGLALAP ÉS NÉGYZET KERÜLETE, TERÜLETE (EGYSÉGNÉGYZET-FELTÖLTÉSSEL)
  // =========================================================================
  {
    id: 'rectangle-square-area',
    categoryId: 'grade-5-6',
    title: 'Téglalap és négyzet kerülete, területe',
    shortTitle: 'Téglalap & négyzet (K, T)',
    subtitle: 'Töltsd fel egységnégyzetekkel a téglalapot, és húzd át négyzetté, hogy lásd a K és T képleteket!',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Húzd a C csúcsot, és nézd meg a csúszkával, hogyan tölti ki pontosan a · b darab 1×1-es egységnégyzet a téglalapot! Ha a = b, a téglalap speciális eseteként négyzetet kapsz.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      C: { x: 486, y: 120 },
    },
    controlPoints: [
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C csúcsot az a szélesség és b magasság állításához!',
        constrain: (p) => {
          const originX = 166
          const originY = 320
          const unitPx = 40
          // Snap gently to half-units so unit squares align cleanly
          const aUnits = clamp(Math.round(((p.x - originX) / unitPx) * 2) / 2, 2, 9)
          const bUnits = clamp(Math.round(((originY - p.y) / unitPx) * 2) / 2, 2, 6)
          return { x: originX + aUnits * unitPx, y: originY - bUnits * unitPx }
        },
      },
    ],
    extraSlider: {
      label: 'Egységnégyzetek feltöltése',
      min: 0,
      max: 100,
      step: 2,
      defaultValue: 100,
      formatValue: (v) => (v === 0 ? 'Csak keret' : v === 100 ? 'Teljes lefedés (a · b)' : `${v}% feltöltve`),
    },
    steps: [
      {
        title: 'A téglalap oldalai és kerülete (K = 2a + 2b)',
        description:
          'A téglalap szemközti oldalai egyenlő hosszúak és minden szöge $90^\\circ$. A **kerület** a határvonal teljes hossza: körbejárva $a + b + a + b = 2(a + b)$.',
        math: 'K_{\\text{téglalap}} = 2(a + b), \\qquad K_{\\text{négyzet}} = 4a',
      },
      {
        title: 'Egységnégyzetek sorba rendezése (1 cm × 1 cm)',
        description:
          'Húzd a csúszkát! Egyetlen sorba pontosan $a$ darab $1\\text{ cm}^2$-es egységnégyzet fér, és összesen $b$ ilyen sor áll egymás fölött.',
        math: '1\\text{ sor} = a\\text{ db}, \\qquad b\\text{ sor} = a \\cdot b\\text{ db egységnégyzet}',
      },
      {
        title: 'Területképlet (T = a · b) és a négyzet különleges esete',
        description:
          'A teljes terület az egységnégyzetek száma: $T = a \\cdot b$. Próbáld meg úgy húzni a $C$ csúcsot, hogy $a = b$ legyen — ekkor **négyzetet** kapsz ($T = a^2$)!',
        math: 'T_{\\text{téglalap}} = a \\cdot b, \\qquad T_{\\text{négyzet}} = a^2',
        tip: 'Állítsd a C pontot 5 × 5 cm-re, majd csúsztasd a feltöltés csúszkát 0%-tól 100%-ig!',
      },
    ],
    buildScene: (pts, fillPct) => {
      const unitPx = 40
      const A = { x: 166, y: 320 }
      const C = pts.C
      const B = { x: C.x, y: A.y }
      const D = { x: A.x, y: C.y }

      const a = (B.x - A.x) / unitPx
      const b = (A.y - D.y) / unitPx
      const K = 2 * (a + b)
      const T = a * b
      const isSquare = Math.abs(a - b) < 0.05

      const elements: SceneElement[] = [
        // Step 0: Main rectangle & right angles
        {
          kind: 'polygon',
          id: 'rect-main',
          points: [A, B, C, D],
          step: 0,
          style: isSquare ? 'emerald' : 'primary',
          fill: isSquare ? 'rgba(5, 150, 105, 0.08)' : 'rgba(29, 78, 216, 0.07)',
          width: 2.6,
        },
        { kind: 'rightAngle', id: 'ra-a', vertex: A, p1: B, p2: D, step: 0, style: 'muted', size: 12 },
        { kind: 'rightAngle', id: 'ra-b', vertex: B, p1: A, p2: C, step: 0, style: 'muted', size: 12 },
        {
          kind: 'segment',
          id: 'seg-a',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 3,
          label: `a = ${fmt(a, 1)} cm`,
          labelOffset: { x: 0, y: 24 },
        },
        {
          kind: 'segment',
          id: 'seg-b',
          a: A,
          b: D,
          step: 0,
          style: 'gold',
          width: 3,
          label: `b = ${fmt(b, 1)} cm`,
          labelOffset: { x: -56, y: 0 },
        },
        { kind: 'point', id: 'pt-a', p: A, label: 'A', step: 0, style: 'primary', labelOffset: { x: -15, y: 15 } },
        { kind: 'point', id: 'pt-b', p: B, label: 'B', step: 0, style: 'primary', labelOffset: { x: 15, y: 15 } },
        { kind: 'point', id: 'pt-d', p: D, label: 'D', step: 0, style: 'primary', labelOffset: { x: -15, y: -15 } },
      ]

      // Step 1: Animated unit-square tiling (supports fractional half-unit strips cleanly!)
      const cols = Math.ceil(a)
      const rows = Math.ceil(b)
      const totalCells = cols * rows
      const visibleCells = Math.round((fillPct / 100) * totalCells)
      let cellIdx = 0

      for (let r = 0; r < rows; r++) {
        const yBottom = A.y - r * unitPx
        const cellH = Math.min(unitPx, Math.max(0, yBottom - D.y))
        if (cellH < 1) continue
        for (let c = 0; c < cols; c++) {
          cellIdx += 1
          if (cellIdx > visibleCells) break
          const xLeft = A.x + c * unitPx
          const cellW = Math.min(unitPx, Math.max(0, B.x - xLeft))
          if (cellW < 1) continue

          const p0 = { x: xLeft, y: yBottom }
          const p1 = { x: xLeft + cellW, y: yBottom }
          const p2 = { x: xLeft + cellW, y: yBottom - cellH }
          const p3 = { x: xLeft, y: yBottom - cellH }
          const isChecker = (r + c) % 2 === 0
          elements.push({
            kind: 'polygon',
            id: `unit-${r}-${c}`,
            points: [p0, p1, p2, p3],
            step: 1,
            style: isSquare ? 'emerald' : 'gold',
            fill: isSquare
              ? isChecker
                ? 'rgba(16, 185, 129, 0.24)'
                : 'rgba(16, 185, 129, 0.13)'
              : isChecker
                ? 'rgba(245, 158, 11, 0.24)'
                : 'rgba(59, 130, 246, 0.14)',
            width: 1,
          })
        }
      }

      // Step 2: Area badge inside the figure & diagonal
      elements.push(
        {
          kind: 'segment',
          id: 'diag-ac',
          a: A,
          b: C,
          step: 2,
          style: 'violet',
          dashed: true,
          width: 1.8,
        },
        {
          kind: 'text',
          id: 'txt-area',
          p: mid(A, C),
          text: isSquare
            ? `Négyzet: T = ${fmt(a, 1)}² = ${fmt(T, 2)} cm²`
            : `T = ${fmt(a, 1)} · ${fmt(b, 1)} = ${fmt(T, 2)} cm²`,
          step: 2,
          style: isSquare ? 'emerald' : 'primary',
          size: 14,
        },
        {
          kind: 'point',
          id: 'pt-c',
          p: C,
          label: 'C',
          step: 0,
          style: 'crimson',
          draggableId: 'C',
          labelOffset: { x: 16, y: -16 },
        }
      )

      return {
        elements,
        measurements: [
          { label: 'Alakzat', value: isSquare ? 'Négyzet (a = b)' : 'Téglalap', accent: isSquare ? 'emerald' : 'blue' },
          { label: 'Oldalak (a, b)', value: `${fmt(a, 1)} cm ; ${fmt(b, 1)} cm`, accent: 'blue' },
          { label: 'Kerület (K = 2a + 2b)', value: `${fmt(K, 1)} cm`, accent: 'gold' },
          { label: 'Terület (T = a · b)', value: `${fmt(T, 2)} cm²`, accent: 'emerald' },
        ],
      }
    },
    proofIntro: 'A téglalap területe az egyik legalapvetőbb geometriai képlet — szinte minden más síkidom területét erre vezetjük vissza!',
    proofSteps: [
      {
        title: '1. Miért K = 2(a + b)?',
        explanation: 'A téglalapnak két $a$ hosszúságú és két $b$ hosszúságú oldala van, így a határvonal hossza $K = a + b + a + b = 2(a + b)$.',
        math: 'K = 2a + 2b = 2(a + b)',
        relatedStep: 0,
      },
      {
        title: '2. Miért T = a · b?',
        explanation: 'Ha az oldalak egész számú egységek, $b$ darab sor mindegyikében $a$ egységnégyzet sorakozik, tehát összesen $a \\cdot b$ darab $1\\text{ cm}^2$-es négyzet fedi le maradék nélkül.',
        math: 'T = a \\cdot b, \\qquad a = b \\implies T = a^2',
        relatedStep: 1,
      },
    ],
    proofConclusion: 'A négyzet speciális téglalap ($a = b$), amelynek minden oldala egyenlő, átlói pedig $d = a\\sqrt{2}$ hosszúak és merőlegesek egymásra.',
    funFacts: [
      {
        title: 'Ugyanazzal a kerülettel a négyzetnek legnagyobb a területe!',
        body: 'Ha 24 cm kerítésed van: egy 10×2 cm-es téglalap területe csak 20 cm², míg a 6×6 cm-es négyzeté 36 cm²!',
      },
    ],
    tryItPrompts: [
      'Húzd a C csúcsot úgy, hogy a = 5 cm és b = 5 cm legyen — figyeld, hogyan vált zöld Négyzet módra!',
      'Hasonlíts össze két 20 cm kerületű téglalapot (pl. 8×2 és 5×5) — melyiknek nagyobb a területe?',
    ],
    quiz: [
      {
        question: 'Egy téglalap oldalai a = 8 cm és b = 3 cm. Mennyi a kerülete és a területe?',
        options: ['K = 11 cm, T = 24 cm²', 'K = 22 cm, T = 24 cm²', 'K = 24 cm, T = 22 cm²', 'K = 22 cm, T = 11 cm²'],
        correctIndex: 1,
        explanation: 'K = 2·(8 + 3) = 22 cm, és T = 8 · 3 = 24 cm².',
      },
    ],
  },

  // =========================================================================
  // 2. HÁROMSZÖG ÉS PARALELOGRAMMA KERÜLETE, TERÜLETE (ANIMÁLT ÁTDARABOLÁS)
  // =========================================================================
  {
    id: 'triangle-parallelogram-area',
    categoryId: 'grade-7',
    title: 'Háromszög és paralelogramma kerülete, területe',
    shortTitle: 'Háromszög & paralelogramma',
    subtitle: 'Csúsztasd át a levágott háromszöget a másik oldalra: a paralelogramma téglalap, a háromszög pedig pontosan a fele!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Húzd a D csúcsot tetszőleges dőlésszögbe, majd csúsztasd az „Átdarabolás téglalappá” csúszkát! Élőben látod, hogyan alakul a paralelogramma pontosan a × m téglalappá, és miért a fele a háromszög területe.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 145, y: 315 },
      B: { x: 425, y: 315 },
      D: { x: 225, y: 125 },
    },
    controlPoints: [
      {
        id: 'D',
        label: 'D',
        hint: 'Húzd a D csúcsot a dőlés és az m magasság megváltoztatásához!',
        constrain: (p, all) => ({
          x: clamp(p.x, all.A.x + 25, all.B.x - 15),
          y: clamp(p.y, 85, 255),
        }),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B csúcsot az a alap hosszának állításához!',
        constrain: (p, all) => ({
          x: clamp(p.x, Math.max(all.A.x + 140, all.D.x + 35), 520),
          y: 315,
        }),
      },
    ],
    extraSlider: {
      label: 'Átdarabolás téglalappá (0% → 100%)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
      formatValue: (v) => (v === 0 ? 'Eredeti paralelogramma' : v === 100 ? 'Pontos a × m téglalap!' : `${v}% eltolva`),
    },
    steps: [
      {
        title: 'A paralelogramma alapja (a), oldala (b) és magassága (m)',
        description:
          'A paralelogramma szemközti oldalai párhuzamosak és egyenlőek ($K = 2a + 2b$). A $D$ csúcsból bocsássunk merőleges $m$ magasságot az $AB$ alapra ($F$ talppont)!',
        math: 'K_{\\text{par}} = 2(a + b)',
      },
      {
        title: 'Átdarabolás téglalappá: T = a · m!',
        description:
          'Vágjuk le a bal oldali $AFD$ derékszögű háromszöget, és csúsztassuk át pontosan $a$ távolsággal jobbra (húzd a csúszkát $100\\%$-ra)! Tökéletes $a \\times m$ méretű téglalap jön létre!',
        math: 'T_{\\text{paralelogramma}} = a \\cdot m_a',
      },
      {
        title: 'A háromszög pontosan a paralelogramma fele: T = (a · m) / 2!',
        description:
          'A $BD$ átló két egybevágó háromszögre vágja a paralelogrammát ($\\triangle ABD \\cong \\triangle CDB$). Ezért bármely háromszög területe pontosan az $a \\cdot m_a$ felével egyenlő!',
        math: 'T_{\\triangle} = \\frac{a \\cdot m_a}{2}, \\qquad K_{\\triangle} = a + b + d',
        tip: 'Mozgasd a D csúcsot vízszintesen: az m magasság és az a alap nem változik, így a terület pontosan ugyanannyi marad!',
      },
    ],
    buildScene: (pts, morphPct) => {
      const A = pts.A
      const B = pts.B
      const D = pts.D
      const abVec = sub(B, A)
      const C = add(D, abVec)
      const F = projectPointToLine(D, A, B) // Foot of altitude on AB
      const F2 = add(F, abVec) // Foot shifted by a to right side

      const t = morphPct / 100
      const shift = scale(abVec, t)
      const cutA = add(A, shift)
      const cutF = add(F, shift)
      const cutD = add(D, shift)

      const unitScale = 1 / 35
      const a = dist(A, B) * unitScale
      const b = dist(A, D) * unitScale
      const m = dist(D, F) * unitScale
      const diagBD = dist(B, D) * unitScale
      const Kpar = 2 * (a + b)
      const Tpar = a * m
      const Ttri = Tpar / 2
      const Ktri = a + b + diagBD

      const elements: SceneElement[] = [
        // Step 0: Remaining static right part FBCD (or full parallelogram when t=0)
        {
          kind: 'polygon',
          id: 'par-body',
          points: [F, B, C, D],
          step: 0,
          style: 'primary',
          fill: 'rgba(29, 78, 216, 0.12)',
          width: 2.2,
        },
        // Ghost of original cut triangle AFD
        {
          kind: 'polygon',
          id: 'par-ghost',
          points: [A, F, D],
          step: 0,
          style: 'muted',
          fill: 'rgba(148, 163, 184, 0.08)',
          dashed: true,
          width: 1.4,
        },
        // Moving cut-out right triangle (slides from AFD to B-F2-C!)
        {
          kind: 'polygon',
          id: 'cut-tri',
          points: [cutA, cutF, cutD],
          step: 0,
          style: 'gold',
          fill: 'rgba(245, 158, 11, 0.28)',
          width: 2.4,
        },
        // Altitude DF
        {
          kind: 'segment',
          id: 'alt-df',
          a: D,
          b: F,
          step: 0,
          style: 'crimson',
          dashed: true,
          width: 2.3,
          label: `m = ${fmt(m, 1)} cm`,
          labelOffset: { x: 42, y: 0 },
        },
        { kind: 'rightAngle', id: 'ra-f', vertex: F, p1: B, p2: D, step: 0, style: 'crimson', size: 13 },
        {
          kind: 'segment',
          id: 'base-a',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 3,
          label: `a = ${fmt(a, 1)} cm`,
          labelOffset: { x: 0, y: 24 },
        },
        {
          kind: 'segment',
          id: 'side-b',
          a: A,
          b: D,
          step: 0,
          style: 'violet',
          width: 2.5,
          label: `b = ${fmt(b, 1)} cm`,
          labelOffset: { x: -34, y: -10 },
        },

        // Step 1: Target rectangle dashed frame F-F2-C-D
        {
          kind: 'polygon',
          id: 'target-rect',
          points: [F, F2, C, D],
          step: 1,
          style: 'emerald',
          fill: t > 0.95 ? 'rgba(16, 185, 129, 0.12)' : 'none',
          dashed: t < 0.95,
          width: 2.2,
        },

        // Step 2: Diagonal BD splitting parallelogram into 2 congruent triangles (ΔABD highlighted!)
        {
          kind: 'polygon',
          id: 'tri-half',
          points: [A, B, D],
          step: 2,
          style: 'emerald',
          fill: 'rgba(16, 185, 129, 0.20)',
          width: 2.6,
          label: `Δ T = ${fmt(Ttri, 1)} cm²`,
        },
        {
          kind: 'segment',
          id: 'diag-bd',
          a: B,
          b: D,
          step: 2,
          style: 'emerald',
          width: 2.6,
        },

        // Points
        { kind: 'point', id: 'pt-a', p: A, label: 'A', step: 0, style: 'primary', labelOffset: { x: -15, y: 15 } },
        { kind: 'point', id: 'pt-f', p: F, label: 'F', step: 0, style: 'crimson', labelOffset: { x: 0, y: 18 } },
        { kind: 'point', id: 'pt-c', p: C, label: 'C', step: 0, style: 'primary', labelOffset: { x: 15, y: -15 } },
        {
          kind: 'point',
          id: 'pt-b',
          p: B,
          label: 'B',
          step: 0,
          style: 'crimson',
          draggableId: 'B',
          labelOffset: { x: 16, y: 16 },
        },
        {
          kind: 'point',
          id: 'pt-d',
          p: D,
          label: 'D',
          step: 0,
          style: 'crimson',
          draggableId: 'D',
          labelOffset: { x: -16, y: -16 },
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Paralelogramma K = 2(a+b)', value: `${fmt(Kpar, 1)} cm`, accent: 'violet' },
          { label: 'Paralelogramma T = a · m', value: `${fmt(Tpar, 2)} cm²`, accent: 'gold' },
          { label: 'Háromszög T = (a·m)/2', value: `${fmt(Ttri, 2)} cm²`, accent: 'emerald' },
          { label: 'Háromszög K = a + b + d', value: `${fmt(Ktri, 1)} cm`, accent: 'blue' },
        ],
      }
    },
    proofIntro: 'Egyetlen vágás és eltolás megmutatja, hogy a paralelogramma területe csak az alaptól és a magasságtól függ (Cavalieri-elv 2D-ben!).',
    proofSteps: [
      {
        title: '1. Paralelogramma → téglalap',
        explanation: 'A $D$-ből húzott magasság levágja az $AFD$ derékszögű háromszöget, amelyet az $AB$ irányába eltolva pontosan kiegészíti a maradék trapézt az $a \\times m$ méretű téglalappá.',
        math: 'T_{\\text{par}} = a \\cdot m_a',
        relatedStep: 1,
      },
      {
        title: '2. Háromszög = fél paralelogramma',
        explanation: 'Bármely $\\triangle ABD$ háromszöget $180^\\circ$-kal elforgatva az egyik oldal felezőpontja körül paralelogrammát kapunk, így területe pontosan a fele.',
        math: 'T_{\\triangle} = \\frac{1}{2} T_{\\text{par}} = \\frac{a \\cdot m_a}{2}',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'Ha egy háromszög csúcsát az alappal párhuzamos egyenesen mozgatod (nyírás), a kerülete megváltozik, de a területe szigorúan változatlan marad!',
    funFacts: [
      {
        title: 'Miért nem a · b a paralelogramma területe?',
        body: 'Ha egy téglalap keretét oldalra döntöd, az oldalhosszok (a és b) maradnak, a kerület változatlan, de a magasság (m) csökken — végül lapos vonallá zsugorodva a terület 0 lesz!',
      },
    ],
    tryItPrompts: [
      'Húzd a D csúcsot balra és jobbra azonos magasságban: a K kerület változik, de a T terület mozdulatlan marad!',
      'Állítsd az „Átdarabolás” csúszkát 100%-ra, és nézd meg, hogyan simul pontosan össze a téglalap!',
    ],
    quiz: [
      {
        question: 'Egy háromszög alapja a = 12 cm, a hozzá tartozó magasság m = 7 cm. Mennyi a területe?',
        options: ['84 cm²', '42 cm²', '19 cm²', '38 cm²'],
        correctIndex: 1,
        explanation: 'T = (a · m) / 2 = (12 · 7) / 2 = 42 cm².',
      },
    ],
  },

  // =========================================================================
  // 3. ROMBUSZ ÉS DELTOID KERÜLETE, TERÜLETE (ÁTLÓK & BEFOGLALÓ TÉGLALAP)
  // =========================================================================
  {
    id: 'rhombus-deltoid-area',
    categoryId: 'grade-7',
    title: 'Rombusz és deltoid kerülete, területe',
    shortTitle: 'Rombusz & deltoid (e · f / 2)',
    subtitle: 'Hajtsd ki a 4 derékszögű részháromszöget befoglaló téglalappá, hogy lásd: T = (e · f) / 2!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Minden olyan négyszögnek, amelynek átlói merőlegesek egymásra (rombusz, deltoid, négyzet), a területe pontosan a két átló szorzatának a fele! Húzd a csúcsokat és animáld a 4 külső sarok kitöltését!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 170, y: 215 },
      C: { x: 530, y: 215 },
      B: { x: 310, y: 95 },
    },
    controlPoints: [
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B csúcsot vízszintesen (deltoid ↔ rombusz) és függőlegesen (f átló)!',
        constrain: (p, all) => ({
          x: clamp(p.x, all.A.x + 55, all.C.x - 55),
          y: clamp(p.y, 65, 175),
        }),
      },
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C csúcsot az e átló hosszának módosításához!',
        constrain: (p, all) => ({
          x: clamp(p.x, all.B.x + 65, 600),
          y: 215,
        }),
      },
    ],
    extraSlider: {
      label: '4 sarok kihajtása (e × f téglalappá)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 100,
      formatValue: (v) => (v === 0 ? 'Csak a négyszög' : v === 100 ? 'Teljes e × f téglalap (2T)' : `${v}% kihajtva`),
    },
    steps: [
      {
        title: 'Merőleges átlók (e és f) és szimmetria',
        description:
          'A deltoid (és különleges esetként a **rombusz**, ha az átlók felezik is egymást) átlói merőlegesek egymásra ($e \\perp f$), és $4$ derékszögű háromszögre osztják a síkidomot.',
        math: 'e \\perp f, \\qquad K_{\\text{deltoid}} = 2(a + b), \\qquad K_{\\text{rombusz}} = 4a',
      },
      {
        title: 'Befoglaló e × f téglalap és a 4 sarok-másolat',
        description:
          'Rajzoljuk a deltoid köré az átlókkal párhuzamos $e \\times f$ téglalapot! A csúszkával nézd meg: mind a $4$ belső derékszögű háromszögnek pontosan egy-egy egybevágó tükörképe van a sarkokban!',
        math: 'T_{\\text{téglalap}} = e \\cdot f = 2 \\cdot T_{\\text{deltoid}}',
      },
      {
        title: 'Területképlet: T = (e · f) / 2!',
        description:
          'Mivel a befoglaló téglalap pontosan kétszer akkora, mint a deltoid (vagy rombusz), a terület mindig $T = \\frac{e \\cdot f}{2}$! Húzd a $B$ csúcsot pontosan középre, hogy **rombuszt** kapj!',
        math: 'T = \\frac{e \\cdot f}{2}',
        tip: 'Állítsd a B pontot az AC átló közepére (a = b): ekkor minden oldal egyenlő, az alakzat rombusz!',
      },
    ],
    buildScene: (pts, foldPct) => {
      const A = pts.A
      const C = pts.C
      const B = pts.B
      const M = { x: B.x, y: A.y } // Intersection of perpendicular diagonals
      const D = { x: B.x, y: 2 * A.y - B.y } // Symmetric reflection across AC

      // Bounding rectangle corners
      const TL = { x: A.x, y: B.y }
      const TR = { x: C.x, y: B.y }
      const BR = { x: C.x, y: D.y }
      const BL = { x: A.x, y: D.y }

      const t = foldPct / 100
      // 4 animated corner copies unfolding from M out to TL, TR, BR, BL!
      const cTL = lerp(M, TL, t)
      const cTR = lerp(M, TR, t)
      const cBR = lerp(M, BR, t)
      const cBL = lerp(M, BL, t)

      const unitScale = 1 / 35
      const e = dist(A, C) * unitScale
      const f = dist(B, D) * unitScale
      const a = dist(A, B) * unitScale
      const b = dist(B, C) * unitScale
      const isRhombus = Math.abs(a - b) < 0.15
      const K = 2 * (a + b)
      const T = (e * f) / 2

      const elements: SceneElement[] = [
        // Step 1: Bounding rectangle frame
        {
          kind: 'polygon',
          id: 'bbox',
          points: [TL, TR, BR, BL],
          step: 1,
          style: 'muted',
          fill: 'none',
          dashed: true,
          width: 1.7,
        },
        // 4 animated congruent corner triangles (unfold from inside to outer corners!)
        {
          kind: 'polygon',
          id: 'corner-tl',
          points: [A, B, cTL],
          step: 1,
          style: 'gold',
          fill: 'rgba(245, 158, 11, 0.22)',
          width: 1.4,
        },
        {
          kind: 'polygon',
          id: 'corner-tr',
          points: [B, C, cTR],
          step: 1,
          style: 'gold',
          fill: 'rgba(245, 158, 11, 0.22)',
          width: 1.4,
        },
        {
          kind: 'polygon',
          id: 'corner-br',
          points: [C, D, cBR],
          step: 1,
          style: 'gold',
          fill: 'rgba(245, 158, 11, 0.22)',
          width: 1.4,
        },
        {
          kind: 'polygon',
          id: 'corner-bl',
          points: [D, A, cBL],
          step: 1,
          style: 'gold',
          fill: 'rgba(245, 158, 11, 0.22)',
          width: 1.4,
        },

        // Step 0: Main deltoid / rhombus
        {
          kind: 'polygon',
          id: 'kite-main',
          points: [A, B, C, D],
          step: 0,
          style: isRhombus ? 'emerald' : 'primary',
          fill: isRhombus ? 'rgba(16, 185, 129, 0.22)' : 'rgba(37, 99, 235, 0.18)',
          width: 2.8,
        },
        // Diagonals e and f
        {
          kind: 'segment',
          id: 'diag-e',
          a: A,
          b: C,
          step: 0,
          style: 'crimson',
          dashed: true,
          width: 2.2,
          label: `e = ${fmt(e, 1)} cm`,
          labelOffset: { x: 45, y: 18 },
        },
        {
          kind: 'segment',
          id: 'diag-f',
          a: B,
          b: D,
          step: 0,
          style: 'violet',
          dashed: true,
          width: 2.2,
          label: `f = ${fmt(f, 1)} cm`,
          labelOffset: { x: -46, y: -38 },
        },
        { kind: 'rightAngle', id: 'ra-m', vertex: M, p1: C, p2: B, step: 0, style: 'crimson', size: 12 },

        // Side labels
        {
          kind: 'segment',
          id: 'side-ab',
          a: A,
          b: B,
          step: 0,
          style: isRhombus ? 'emerald' : 'primary',
          width: 2.8,
          label: `a = ${fmt(a, 1)}`,
          labelOffset: { x: -26, y: -14 },
        },
        {
          kind: 'segment',
          id: 'side-bc',
          a: B,
          b: C,
          step: 0,
          style: isRhombus ? 'emerald' : 'primary',
          width: 2.8,
          label: `b = ${fmt(b, 1)}`,
          labelOffset: { x: 26, y: -14 },
        },

        // Step 2: Formula banner
        {
          kind: 'text',
          id: 'txt-formula',
          p: { x: (A.x + C.x) / 2, y: D.y + 34 },
          text: `${isRhombus ? 'Rombusz' : 'Deltoid'}: T = (${fmt(e, 1)} · ${fmt(f, 1)}) / 2 = ${fmt(T, 2)} cm²`,
          step: 2,
          style: isRhombus ? 'emerald' : 'primary',
          size: 13.5,
        },

        // Vertices
        { kind: 'point', id: 'pt-a', p: A, label: 'A', step: 0, style: 'primary', labelOffset: { x: -16, y: 0 } },
        { kind: 'point', id: 'pt-d', p: D, label: 'D', step: 0, style: 'primary', labelOffset: { x: 0, y: 18 } },
        { kind: 'point', id: 'pt-m', p: M, step: 0, style: 'crimson', radius: 3.5 },
        {
          kind: 'point',
          id: 'pt-b',
          p: B,
          label: 'B',
          step: 0,
          style: 'crimson',
          draggableId: 'B',
          labelOffset: { x: 0, y: -18 },
        },
        {
          kind: 'point',
          id: 'pt-c',
          p: C,
          label: 'C',
          step: 0,
          style: 'crimson',
          draggableId: 'C',
          labelOffset: { x: 18, y: 0 },
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Alakzat', value: isRhombus ? 'Rombusz (a = b)' : 'Deltoid', accent: isRhombus ? 'emerald' : 'blue' },
          { label: 'Átlók (e, f)', value: `${fmt(e, 1)} cm ; ${fmt(f, 1)} cm`, accent: 'violet' },
          { label: 'Kerület (K = 2a + 2b)', value: `${fmt(K, 1)} cm`, accent: 'gold' },
          { label: 'Terület (T = e·f / 2)', value: `${fmt(T, 2)} cm²`, accent: 'emerald' },
        ],
      }
    },
    proofIntro: 'Az e · f / 2 képlet nemcsak a rombuszra és a deltoidra, hanem bármely merőleges átlójú négyszögre (így a négyzetre is!) igaz.',
    proofSteps: [
      {
        title: '1. Négy derékszögű háromszög',
        explanation: 'A merőleges átlók $4$ derékszögű háromszögre vágják a deltoidot. A befoglaló $e \\times f$ téglalap $4$ sarkában pontosan ezen $4$ háromszög tükörképe látható.',
        math: 'T_{\\text{befoglaló}} = e \\cdot f = 2 \\cdot T',
        relatedStep: 1,
      },
      {
        title: '2. Osztás kettővel + rombusz specialitása',
        explanation: 'Ezért $T = \\frac{e \\cdot f}{2}$. Rombusznál minden oldal egyenlő ($a = b$), tehát a kerület $K = 4a$, és mivel a rombusz paralelogramma is, a $T = a \\cdot m$ képlet is működik rá!',
        math: 'T = \\frac{e \\cdot f}{2} \\quad (\\text{rombusznál } T = a \\cdot m \\text{ is!})',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'Ha egy rombusz átlóit ismered, a Püthagorasz-tétellel az oldala is kijön: $a = \\sqrt{(e/2)^2 + (f/2)^2}$!',
    funFacts: [
      {
        title: 'A négyzet átlós területképlete!',
        body: 'A négyzet speciális rombusz, ahol e = f = d, ezért területe nemcsak a², hanem d²/2 is!',
      },
    ],
    tryItPrompts: [
      'Húzd a B csúcsot középre, míg az Alakzat kártya zöld „Rombusz (a = b)” állapotba nem vált!',
      'Húzd a „4 sarok kihajtása” csúszkát 0%-tól 100%-ig, és figyeld a 4 arany sarokháromszöget!',
    ],
    quiz: [
      {
        question: 'Egy rombusz két átlója e = 10 cm és f = 6 cm. Mennyi a területe?',
        options: ['60 cm²', '30 cm²', '16 cm²', '32 cm²'],
        correctIndex: 1,
        explanation: 'T = (e · f) / 2 = (10 · 6) / 2 = 30 cm².',
      },
    ],
  },
]
