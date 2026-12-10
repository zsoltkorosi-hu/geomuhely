import {
  angleBetweenDeg,
  angleOf,
  centroid,
  circumcenter,
  clamp,
  clampPoint,
  dist,
  fmt,
  mid,
  norm,
  orthocenter,
  projectPointToLine,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

export const TRIANGLE_LESSONS: Lesson[] = [
  // =========================================================================
  // 2.1 PÜTHAGORASZ-TÉTEL — VIZUÁLIS ÁTDARABOLÁS
  // =========================================================================
  {
    id: 'pythagoras-visual',
    categoryId: 'triangles',
    title: 'Püthagorasz-tétel — Vizuális átdarabolás',
    shortTitle: 'Püthagorasz-tétel',
    subtitle: 'Négy egybevágó derékszögű háromszög elcsúsztatásával láthatóvá válik, miért igaz a² + b² = c²',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Két különböző elrendezés ugyanabban az (a + b) oldalú négyzetben: csúsztasd el a 4 háromszöget a csúszkával, és figyeld meg, ahogy a c² terület pontosan a² + b²-té alakul!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      Split: { x: 300, y: 55 },
    },
    controlPoints: [
      {
        id: 'Split',
        label: 'P',
        hint: 'Húzd balra-jobbra a P pontot az a és b befogók arányának változtatásához!',
        constrain: (p) => ({
          x: clamp(p.x, 225, 475),
          y: 55,
        }),
      },
    ],
    extraSlider: {
      label: 'Átdarabolás (háromszögek elcsúsztatása)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
      formatValue: (v) => (v === 0 ? 'c² elrendezés' : v === 100 ? 'a² + b² elrendezés' : `${v}%`),
    },
    steps: [
      {
        title: 'A derékszögű háromszög és az (a + b) oldalú keret',
        description:
          'Veszünk egy $a$ és $b$ befogójú, $c$ átfogójú derékszögű háromszöget, és készítünk egy $(a + b)$ oldalú nagy négyzetet. A $P$ pont mozgatásával szabadon állíthatod $a$ és $b$ arányát!',
        math: 'T_{\\text{nagy}} = (a + b)^2',
      },
      {
        title: 'Négy egybevágó háromszög a négy sarokban',
        description:
          'A nagy négyzet négy sarkába elhelyezünk 4 egybevágó példányt a derékszögű háromszögünkből. Mindegyik négyzetoldal $a + b$ hosszú, a négy átfogó pedig középen egy $c$ oldalú ferde négyzetet fog közre!',
        math: 'T_{\\text{üres}} = c^2',
      },
      {
        title: 'Miért pontosan négyzet a középső c² alakzat?',
        description:
          'A háromszög hegyesszögei $\\alpha + \\beta = 90^\\circ$. Mivel az egyenes szög $180^\\circ$, a nagy négyzet oldalánál két háromszög közötti szög pontosan $180^\\circ - (\\alpha + \\beta) = 90^\\circ$!',
        math: '180^\\circ - (\\alpha + \\beta) = 180^\\circ - 90^\\circ = 90^\\circ',
      },
      {
        title: 'Csúsztasd el a háromszögeket! (c² = a² + b²)',
        description:
          'Használd a lenti „Átdarabolás” csúszkát! Ha a négy háromszöget átrendezzük két $a \\times b$-s téglalapba, a négyzetben maradó üres rész éppen egy $a^2$ és egy $b^2$ területű négyzet. A maradék terület nem változott!',
        math: 'c^2 = a^2 + b^2',
        tip: 'Húzd a csúszkát 0%-ról 100%-ra, majd próbáld ki más a és b értékekkel is!',
      },
    ],
    buildScene: (pts, sliderVal) => {
      // Big square centered horizontally: x in [190, 510], y in [55, 375], side S = 320
      const x0 = 190
      const y0 = 55
      const S = 320
      const a = clamp(pts.Split.x - x0, 35, S - 35)
      const b = S - a
      const c = Math.hypot(a, b)
      const t = sliderVal / 100

      // Smooth ease in-out for sliding triangles
      const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2

      // Corner vertices of the big square
      const TL: Vec2 = { x: x0, y: y0 }
      const TR: Vec2 = { x: x0 + S, y: y0 }
      const BR: Vec2 = { x: x0 + S, y: y0 + S }
      const BL: Vec2 = { x: x0, y: y0 + S }

      // Division points on the 4 edges (c² layout):
      // Top: (x0 + a, y0), Right: (x0 + S, y0 + a), Bottom: (x0 + b, y0 + S), Left: (x0, y0 + b)
      const Ptop: Vec2 = { x: x0 + a, y: y0 }
      const Pright: Vec2 = { x: x0 + S, y: y0 + a }
      const Pbot: Vec2 = { x: x0 + b, y: y0 + S }
      const Pleft: Vec2 = { x: x0, y: y0 + b }

      // 4 congruent right triangles in c² layout:
      // T1 (top-left): TL, Ptop, Pleft  (legs: top=a, left=b)
      // T2 (top-right): TR, Pright, Ptop (legs: right=a, top=b)
      // T3 (bottom-right): BR, Pbot, Pright (legs: bottom=a, right=b)
      // T4 (bottom-left): BL, Pleft, Pbot (legs: left=a, bottom=b)

      // Target a² + b² layout (pure translations without rotation!!):
      // Wait: let's verify pure translations!
      // T1 stays at top-left: (x0, y0), (x0+a, y0), (x0, y0+b) -> horizontal=a, vertical=b.
      // T3 has vertices (x0+S, y0+S), (x0+b, y0+S), (x0+S, y0+a) -> right angle at bottom-right, horizontal leg=a (going left), vertical leg=b (going up)!
      // Translate T3 by (-b, -a) -> moves BR (x0+a+b, y0+a+b) to (x0+a, y0+b)!
      // Then T1 + shifted T3 form an a × b rectangle at top-left: [x0..x0+a] × [y0..y0+b]!
      // Now check T2 and T4:
      // T4 stays at bottom-left? Wait: T4 has right angle at BL (x0, y0+S), vertical leg=a (up to y0+b), horizontal leg=b (right to x0+b)!
      // Actually let's check what T2 has: right angle at TR (x0+S, y0), horizontal leg=b (left to x0+a), vertical leg=a (down to y0+a)!
      // If we translate T2 by (-a, +b): TR (x0+a+b, y0) moves to (x0+b, y0+b)!
      // Then T4 (at bottom-left: [x0..x0+b] × [y0+b..y0+S]) + shifted T2 form a b × a rectangle at bottom-left: [x0..x0+b] × [y0+b..y0+S]? Wait:
      // Wait! If T1+T3 occupies [0..a] × [0..b], and T4+T2 occupies [0..b] × [b..a+b], do they overlap?
      // y ranges are [0..b] and [b..a+b] — DISJOINT!!
      // What empty space is left?
      // Top-right: [a..a+b] × [0..b] -> b × b square = b²!!
      // Bottom-right: [b..a+b] × [b..a+b] -> a × a square = a²!!
      // OH!! PURE TRANSLATION, ZERO OVERLAP, EXACT a² AND b² SQUARES!!
      // Let's double check the shifted vertices:
      // T1 (stays fixed): (x0, y0), (x0+a, y0), (x0, y0+b)
      // T3 shifted by (-b, -a):
      //   BR(x0+a+b, y0+a+b) -> (x0+a, y0+b)
      //   Pbot(x0+b, y0+a+b) -> (x0, y0+b)
      //   Pright(x0+a+b, y0+a) -> (x0+a, y0)
      //   Matches T1 hypotenuse (x0+a, y0) <-> (x0, y0+b) PERFECTLY!
      // T4 (stays fixed): (x0, y0+a+b), (x0, y0+b), (x0+b, y0+a+b)
      // T2 shifted by (-a, +b):
      //   TR(x0+a+b, y0) -> (x0+b, y0+b)
      //   Pright(x0+a+b, y0+a) -> (x0+b, y0+a+b)
      //   Ptop(x0+a, y0) -> (x0, y0+b)
      //   Matches T4 hypotenuse (x0, y0+b) <-> (x0+b, y0+a+b) PERFECTLY!
      // Let's verify the 2 remaining squares:
      // Top-right: x in [x0+a, x0+a+b] (width b), y in [y0, y0+b] (height b) -> b²!
      // Bottom-right: x in [x0+b, x0+a+b] (width a), y in [y0+b, y0+a+b] (height a) -> a²!
      // That is mathematical perfection!

      const shiftPts = (poly: Vec2[], dx: number, dy: number): Vec2[] =>
        poly.map((p) => ({ x: p.x + dx * ease, y: p.y + dy * ease }))

      const T1 = [TL, Ptop, Pleft]
      const T2 = shiftPts([TR, Pright, Ptop], -a, b)
      const T3 = shiftPts([BR, Pbot, Pright], -b, -a)
      const T4 = [BL, Pleft, Pbot]

      const unitScale = 10 / S
      const aU = a * unitScale
      const bU = b * unitScale
      const cU = c * unitScale

      const elements: SceneElement[] = [
        // Step 0: Outer (a+b) square and first triangle T1
        {
          kind: 'polygon',
          id: 'outer-sq',
          points: [TL, TR, BR, BL],
          step: 0,
          style: 'muted',
          width: 2.2,
          fill: 'rgba(100, 116, 139, 0.04)',
        },
        {
          kind: 'polygon',
          id: 'tri-1',
          points: T1,
          step: 0,
          style: 'primary',
          width: 2.2,
          fill: 'rgba(37, 99, 235, 0.22)',
        },
        {
          kind: 'rightAngle',
          id: 'ra-TL',
          vertex: TL,
          p1: Ptop,
          p2: Pleft,
          size: 13,
          step: 0,
          style: 'crimson',
        },
        {
          kind: 'segment',
          id: 'seg-a-top',
          a: TL,
          b: Ptop,
          step: 0,
          style: 'gold',
          width: 3.5,
          label: `a = ${fmt(aU)}`,
          labelOffset: { x: 0, y: -18 },
        },
        {
          kind: 'segment',
          id: 'seg-b-top',
          a: Ptop,
          b: TR,
          step: 0,
          style: 'emerald',
          width: 3.5,
          label: `b = ${fmt(bU)}`,
          labelOffset: { x: 0, y: -18 },
        },
        {
          kind: 'point',
          id: 'pt-split',
          p: Ptop,
          step: 0,
          label: 'P',
          labelOffset: { x: 0, y: -22 },
          style: 'crimson',
          draggableId: 'Split',
        },

        // Step 1: Central c² square (when t is near 0) and the other 3 triangles
        ...(t < 0.08
          ? [
              {
                kind: 'polygon' as const,
                id: 'sq-c2',
                points: [Ptop, Pright, Pbot, Pleft],
                step: 1,
                style: 'violet' as const,
                width: 2.4,
                fill: 'rgba(124, 58, 237, 0.16)',
                label: `c² = ${fmt(cU * cU)}`,
              },
            ]
          : []),

        // Revealed b² and a² squares when t > 0.85
        ...(t > 0.85
          ? [
              {
                kind: 'polygon' as const,
                id: 'sq-b2',
                points: [
                  { x: x0 + a, y: y0 },
                  { x: x0 + S, y: y0 },
                  { x: x0 + S, y: y0 + b },
                  { x: x0 + a, y: y0 + b },
                ],
                step: 3,
                style: 'emerald' as const,
                width: 2.4,
                fill: 'rgba(5, 150, 105, 0.2)',
                label: `b² = ${fmt(bU * bU)}`,
              },
              {
                kind: 'polygon' as const,
                id: 'sq-a2',
                points: [
                  { x: x0 + b, y: y0 + b },
                  { x: x0 + S, y: y0 + b },
                  { x: x0 + S, y: y0 + S },
                  { x: x0 + b, y: y0 + S },
                ],
                step: 3,
                style: 'gold' as const,
                width: 2.4,
                fill: 'rgba(217, 119, 6, 0.22)',
                label: `a² = ${fmt(aU * aU)}`,
              },
            ]
          : []),

        {
          kind: 'polygon',
          id: 'tri-2',
          points: T2,
          step: 1,
          style: 'primary',
          width: 2.2,
          fill: 'rgba(37, 99, 235, 0.22)',
        },
        {
          kind: 'polygon',
          id: 'tri-3',
          points: T3,
          step: 1,
          style: 'primary',
          width: 2.2,
          fill: 'rgba(37, 99, 235, 0.22)',
        },
        {
          kind: 'polygon',
          id: 'tri-4',
          points: T4,
          step: 1,
          style: 'primary',
          width: 2.2,
          fill: 'rgba(37, 99, 235, 0.22)',
        },

        // Step 2: Right angle inside central c² square (when t < 0.08)
        ...(t < 0.08
          ? [
              {
                kind: 'rightAngle' as const,
                id: 'ra-c2',
                vertex: Ptop,
                p1: Pleft,
                p2: Pright,
                size: 14,
                step: 2,
                style: 'violet' as const,
              },
              {
                kind: 'angleArc' as const,
                id: 'ang-alpha',
                vertex: Ptop,
                p1: TL,
                p2: Pleft,
                r: 22,
                step: 2,
                label: 'α',
                style: 'gold' as const,
              },
              {
                kind: 'angleArc' as const,
                id: 'ang-beta',
                vertex: Ptop,
                p1: TR,
                p2: Pright,
                r: 22,
                step: 2,
                label: 'β',
                style: 'emerald' as const,
              },
            ]
          : []),

        // Side labels outside frame
        {
          kind: 'text',
          id: 'lbl-left-b',
          p: { x: x0 - 28, y: y0 + b / 2 },
          text: `b`,
          step: 0,
          style: 'emerald',
          size: 14,
        },
        {
          kind: 'text',
          id: 'lbl-left-a',
          p: { x: x0 - 28, y: y0 + b + a / 2 },
          text: `a`,
          step: 1,
          style: 'gold',
          size: 14,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'a² terület', value: fmt(aU * aU), accent: 'gold' },
          { label: 'b² terület', value: fmt(bU * bU), accent: 'emerald' },
          { label: 'a² + b² összeg', value: fmt(aU * aU + bU * bU), accent: 'blue' },
          { label: 'c² terület', value: fmt(cU * cU), accent: 'violet', note: '= a² + b²' },
          { label: 'Átfogó (c)', value: fmt(cU), accent: 'default' },
        ],
      }
    },
    proofIntro:
      'A Püthagorasz-tételnek több száz bizonyítása létezik — ez a területi átdarabolás az egyik legközérthetőbb, mert szó szerint látjuk a területek egyenlőségét.',
    proofSteps: [
      {
        title: '1. Az (a + b) oldalú nagy négyzet területe',
        explanation:
          'Mindkét elrendezés ugyanabban az $(a + b)$ oldalú négyzetben történik, és pontosan ugyanazt a 4 egybevágó derékszögű háromszöget tartalmazza.',
        math: 'T_{\\text{nagy}} = (a + b)^2 = a^2 + 2ab + b^2',
        relatedStep: 0,
      },
      {
        title: '2. Első elrendezés: a négy háromszög + c²',
        explanation:
          'Mivel egy derékszögű háromszög területe $\\frac{ab}{2}$, négy háromszög összterülete $4 \\cdot \\frac{ab}{2} = 2ab$. A középen maradó $c$ oldalú négyzet területe $c^2$:',
        math: 'T_{\\text{nagy}} = 4 \\cdot \\frac{ab}{2} + c^2 = 2ab + c^2',
        relatedStep: 1,
      },
      {
        title: '3. Második elrendezés: két téglalap + a² + b²',
        explanation:
          'A háromszögek elcsúsztatása után két $a \\times b$-s téglalap ($2ab$) és két üres négyzet ($a^2$ és $b^2$) tölti ki a keretet. Mivel mindkettő ugyanazt a $T_{\\text{nagy}}$ területet adja:',
        math: '2ab + c^2 = 2ab + a^2 + b^2 \\;\\Longrightarrow\\; c^2 = a^2 + b^2',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Bármely derékszögű háromszögben a két befogóra emelt négyzet területeinek összege egyenlő az átfogóra emelt négyzet területével.',
    funFacts: [
      {
        title: 'Már Babilonban is ismerték',
        body: 'Bár Püthagorasz nevét viseli (Kr. e. 6. sz.), a babiloni agyagtáblákon (Plimpton 322) már ezer évvel korábban is szerepeltek pitagoraszi számhármasok, mint a 3–4–5 vagy a 119–120–169.',
      },
    ],
    tryItPrompts: [
      'Húzd az „Átdarabolás” csúszkát lassan 0%-ról 100%-ra, majd vissza!',
      'Állítsd a P pontot pontosan középre (a = b)! Mit veszel észre a két színes négyzeten?',
    ],
    quiz: [
      {
        question: 'A bizonyításban miért pontosan 90°-osak a középső c oldalú négyszög szögei?',
        options: [
          'Mert minden négyzet oldala párhuzamos',
          'Mert a két szomszédos hegyesszög összege α + β = 90°, és 180° − 90° = 90°',
          'Mert c mindig nagyobb, mint a + b',
          'Csak akkor 90°, ha a = b',
        ],
        correctIndex: 1,
        explanation:
          'A nagy négyzet oldalánál egy egyenes szög (180°) van, amelyből két derékszögű háromszög hegyesszöge (α és β, amelyek összege 90°) vesz el helyet, így középre pontosan 90° marad.',
      },
    ],
  },

  // =========================================================================
  // 2.2 THALÉSZ-TÉTEL — FÉLKÖRBE ÍRT DERÉKSZÖG
  // =========================================================================
  {
    id: 'thales-theorem',
    categoryId: 'triangles',
    title: 'Thalész-tétel — Félkörbe írt derékszög',
    shortTitle: 'Thalész-tétel',
    subtitle: 'A kör átmérőjének két végpontját a kör bármely más pontjával összekötve mindig derékszögű háromszöget kapunk',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Húzd körbe a C pontot a Thalész-körön! Látni fogod, hogy az ACB szög minden egyes helyzetben hajszálpontosan 90° marad — és a két egyenlő szárú rész-háromszög azonnal megmutatja, miért.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 245 },
      C: { x: 255, y: 112 },
    },
    controlPoints: [
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd végig a C pontot a félkör ívén!',
        constrain: (p, pts) => {
          const O = pts.O
          const R = 165
          let a = angleOf(O, p)
          // Keep C on upper semicircle away from A (pi) and B (0) by ~10 deg
          if (a > 0) {
            a = a < Math.PI / 2 ? -0.18 : -Math.PI + 0.18
          } else {
            a = clamp(a, -Math.PI + 0.18, -0.18)
          }
          return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
        },
      },
    ],
    steps: [
      {
        title: 'Az AB átmérő és a Thalész-kör',
        description:
          'Veszünk egy $O$ középpontú, $r$ sugarú kört és egy $AB$ átmérőjét ($OA = OB = r$).',
        math: 'OA = OB = r',
      },
      {
        title: 'A C pont a köríven és az ABC háromszög',
        description:
          'Kijelölünk egy tetszőleges $C$ pontot a körvonalon, és összekötjük $A$-val és $B$-vel. Húzd el a $C$ pontot! Akárhová teszed, $\\angle ACB$ pontosan $90^\\circ$!',
        math: '\\angle ACB = 90^\\circ',
        tip: 'Húzd a piros C pontot egészen közel A-hoz vagy B-hez — a derékszög jel sosem mozdul el 90°-ról!',
      },
      {
        title: 'Az OC sugár behúzása',
        description:
          'A bizonyítás kulcsa egyetlen segédvonal: kössük össze a középpontot $C$-vel! Mivel $A, B, C$ mind a körön vannak, $OA = OB = OC = r$.',
        math: 'OA = OC = OB = r',
      },
      {
        title: 'Két egyenlő szárú háromszög szögei',
        description:
          'Az $OAC$ és $OBC$ háromszögek egyenlő szárúak! Ezért az alapjaikon fekvő szögek egyenlők ($\\alpha$ és $\\beta$). A nagy $ABC$ háromszög belső szögeinek összege $2\\alpha + 2\\beta = 180^\\circ$, tehát $\\alpha + \\beta = 90^\\circ$!',
        math: '\\alpha + (\\alpha + \\beta) + \\beta = 180^\\circ \\;\\Longrightarrow\\; \\alpha + \\beta = 90^\\circ',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 165
      const A: Vec2 = { x: O.x - R, y: O.y }
      const B: Vec2 = { x: O.x + R, y: O.y }
      const C = pts.C

      const alpha = angleBetweenDeg(A, B, C)
      const beta = angleBetweenDeg(B, A, C)
      const gamma = angleBetweenDeg(C, A, B)

      const elements: SceneElement[] = [
        // Step 0: Circle & diameter AB
        {
          kind: 'circle',
          id: 'thales-circ',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2.1,
        },
        {
          kind: 'segment',
          id: 'seg-AB',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 2.6,
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: 0, y: 18 },
          style: 'primary',
          radius: 4.5,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: -18, y: 4 },
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 18, y: 4 },
          style: 'primary',
        },

        // Step 1: Triangle ABC & right angle at C
        {
          kind: 'polygon',
          id: 'tri-ABC',
          points: [A, B, C],
          step: 1,
          style: 'primary',
          width: 0,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'segment',
          id: 'seg-AC',
          a: A,
          b: C,
          step: 1,
          style: 'primary',
          width: 2.8,
        },
        {
          kind: 'segment',
          id: 'seg-BC',
          a: B,
          b: C,
          step: 1,
          style: 'primary',
          width: 2.8,
        },
        {
          kind: 'rightAngle',
          id: 'ra-C',
          vertex: C,
          p1: A,
          p2: B,
          size: 16,
          step: 1,
          style: 'crimson',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 1,
          label: 'C',
          labelOffset: scale(norm(sub(C, O)), 22),
          style: 'crimson',
          draggableId: 'C',
        },

        // Step 2: Radius OC and equal ticks on OA, OB, OC
        {
          kind: 'segment',
          id: 'seg-OC',
          a: O,
          b: C,
          step: 2,
          style: 'violet',
          width: 2.5,
          dashed: true,
          ticks: 1,
          label: 'r',
          labelOffset: { x: 14, y: 0 },
        },
        {
          kind: 'segment',
          id: 'seg-OA-tick',
          a: O,
          b: A,
          step: 2,
          style: 'violet',
          width: 2.6,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'seg-OB-tick',
          a: O,
          b: B,
          step: 2,
          style: 'violet',
          width: 2.6,
          ticks: 1,
        },

        // Step 3: Angle arcs alpha & beta
        {
          kind: 'angleArc',
          id: 'ang-A',
          vertex: A,
          p1: B,
          p2: C,
          r: 32,
          step: 3,
          label: `α`,
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-CA',
          vertex: C,
          p1: A,
          p2: O,
          r: 32,
          step: 3,
          label: `α`,
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-B',
          vertex: B,
          p1: A,
          p2: C,
          r: 32,
          step: 3,
          label: `β`,
          style: 'emerald',
        },
        {
          kind: 'angleArc',
          id: 'ang-CB',
          vertex: C,
          p1: O,
          p2: B,
          r: 36,
          step: 3,
          label: `β`,
          style: 'emerald',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'α szög', value: `${fmt(alpha, 1)}°`, accent: 'gold' },
          { label: 'β szög', value: `${fmt(beta, 1)}°`, accent: 'emerald' },
          { label: 'α + β = ∠ACB', value: `${fmt(gamma, 1)}°`, accent: 'crimson', note: 'Mindig 90°!' },
        ],
      }
    },
    proofIntro:
      'Milétoszi Thalész tétele az ókori görög geometria egyik legelső bizonyított tétele. Egyetlen behúzott sugár elég hozzá!',
    proofSteps: [
      {
        title: '1. Három egyenlő sugár',
        explanation:
          'Mivel $A, B, C$ mind az $O$ középpontú körön fekszenek, a középponttól való távolságuk egyenlő:',
        math: 'OA = OB = OC = r',
        relatedStep: 2,
      },
      {
        title: '2. Két egyenlő szárú háromszög',
        explanation:
          'Az $OAC$ háromszögben $OA = OC$, ezért a szárakkal szemközti szögek egyenlők: $\\angle OAC = \\angle OCA = \\alpha$. Hasonlóan az $OBC$ háromszögben $\\angle OBC = \\angle OCB = \\beta$.',
        math: '\\angle ACB = \\angle OCA + \\angle OCB = \\alpha + \\beta',
        relatedStep: 3,
      },
      {
        title: '3. A háromszög belső szögeinek összege',
        explanation:
          'Az $ABC$ háromszög belső szögeinek összege $180^\\circ$:',
        math: '\\alpha + (\\alpha + \\beta) + \\beta = 180^\\circ \\;\\Longrightarrow\\; 2(\\alpha + \\beta) = 180^\\circ \\;\\Longrightarrow\\; \\alpha + \\beta = 90^\\circ',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Mivel $\\angle ACB = \\alpha + \\beta = 90^\\circ$, a $C$ csúcsnál minden helyzetben pontos derékszög keletkezik.',
    funFacts: [
      {
        title: 'Az ököráldozat legendája',
        body: 'A hagyomány szerint Thalész annyira megörült a tétel bizonyításának, hogy hálából egy ökröt áldozott az isteneknek.',
      },
      {
        title: 'Mire jó a gyakorlatban?',
        body: 'Ácsok és mérnökök könnyen ellenőrizhetik vele, hogy egy kivágott félkör pontos-e, vagy derékszöget szerkeszthetnek vele (lásd a Kör érintője leckét!).',
      },
    ],
    tryItPrompts: [
      'Húzd a C pontot pontosan az O fölé! Mekkora ekkor α és β?',
      'Húzd C-t nagyon közel A-hoz: mekkora lesz α, és mekkora β?',
    ],
    quiz: [
      {
        question: 'Ha a Thalész-körön fekvő C pontnál α = 28°, mekkora a β szög?',
        options: ['28°', '56°', '62°', '90°'],
        correctIndex: 2,
        explanation: 'Mivel α + β = 90°, ezért β = 90° − 28° = 62°.',
      },
    ],
  },

  // =========================================================================
  // 2.3 HÁROMSZÖG NEVEZETES PONTJAI ÉS AZ EULER-EGYENES
  // =========================================================================
  {
    id: 'euler-line',
    categoryId: 'triangles',
    title: 'Háromszög nevezetes pontjai és az Euler-egyenes',
    shortTitle: 'Euler-egyenes (O, S, M)',
    subtitle: 'A súlypont, a köré írt kör középpontja és a magasságpont mindig egyetlen egyenesre esik!',
    difficulty: 'Haladó',
    durationMin: 8,
    summary:
      'Bármilyen háromszöget is rajzolsz, három látszólag független nevezetes pontja — O, S és M — varázslatos módon egy egyenesen sorakozik, méghozzá pontosan 2 : 1 távolságarányban!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 155, y: 342 },
      B: { x: 545, y: 342 },
      C: { x: 280, y: 90 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        constrain: (p) => clampPoint(p, 70, 630, 55, 385),
      },
      {
        id: 'B',
        label: 'B',
        constrain: (p) => clampPoint(p, 70, 630, 55, 385),
      },
      {
        id: 'C',
        label: 'C',
        constrain: (p) => clampPoint(p, 70, 630, 55, 385),
      },
    ],
    steps: [
      {
        title: 'Tetszőleges ABC háromszög',
        description:
          'Induljunk ki egy tetszőleges $ABC$ háromszögből! Húzd el bármelyik piros csúcsot — próbálj ki hegyesszögű, derékszögű és tompaszögű háromszöget is!',
      },
      {
        title: 'Súlyvonalak és a Súlypont (S)',
        description:
          'Minden csúcsot összekötünk a szemközti oldal felezőpontjával. A három súlyvonal egy pontban, a **súlypontban ($S$)** metszi egymást, amely a csúcsoktól $2:1$ arányban osztja a súlyvonalakat.',
        math: 'AS : SF_a = 2 : 1',
      },
      {
        title: 'Oldalfelező merőlegesek és a Köré írt kör (O)',
        description:
          'Az oldalak felezőmerőlegesei a **köré írt kör középpontjában ($O$)** találkoznak. Innen mindhárom csúcs azonos $R$ távolságra van.',
        math: 'OA = OB = OC = R',
      },
      {
        title: 'Magasságvonalak és a Magasságpont (M)',
        description:
          'A csúcsokból a szemközti oldal egyenesére állított merőlegesek a **magasságpontban ($M$)** metszik egymást. Tompaszögű háromszögnél $M$ (és $O$ is) a háromszögön kívülre kerül!',
      },
      {
        title: 'Az Euler-egyenes (O – S – M)',
        description:
          'Leonhard Euler 1765-ben bizonyította: $O$, $S$ és $M$ **mindig egy egyenesen** (az Euler-egyenesen) fekszik, és $S$ mindig pontosan a harmadoló pont közöttük: $SM = 2 \\cdot SO$!',
        math: 'SM = 2 \\cdot SO',
        tip: 'Húzd el a C csúcsot, hogy a háromszög szabályos legyen: ekkor O, S és M egyetlen pontba olvad össze!',
      },
    ],
    buildScene: (pts) => {
      const { A, B, C } = pts
      const Fa = mid(B, C)
      const Fb = mid(A, C)
      const Fc = mid(A, B)

      const S = centroid(A, B, C)
      const O = circumcenter(A, B, C) ?? S
      const M = orthocenter(A, B, C) ?? S

      const Ha = projectPointToLine(A, B, C)
      const Hb = projectPointToLine(B, A, C)
      const Hc = projectPointToLine(C, A, B)

      const R = dist(O, A)
      const so = dist(S, O)
      const sm = dist(S, M)
      const unitScale = 10 / 390

      const elements: SceneElement[] = [
        // Step 0: Triangle ABC
        {
          kind: 'polygon',
          id: 'tri-main',
          points: [A, B, C],
          step: 0,
          style: 'primary',
          width: 2.6,
          fill: 'rgba(37, 99, 235, 0.06)',
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: -16, y: 16 },
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 16, y: 16 },
          style: 'crimson',
          draggableId: 'B',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: { x: 0, y: -18 },
          style: 'crimson',
          draggableId: 'C',
        },

        // Step 1: Medians & Centroid S
        { kind: 'segment', id: 'med-A', a: A, b: Fa, step: 1, style: 'emerald', dashed: true, width: 1.5 },
        { kind: 'segment', id: 'med-B', a: B, b: Fb, step: 1, style: 'emerald', dashed: true, width: 1.5 },
        { kind: 'segment', id: 'med-C', a: C, b: Fc, step: 1, style: 'emerald', dashed: true, width: 1.5 },
        {
          kind: 'point',
          id: 'pt-S',
          p: S,
          step: 1,
          label: 'S',
          labelOffset: { x: 14, y: -12 },
          style: 'emerald',
          radius: 6,
        },

        // Step 2: Circumcenter O & Circumcircle
        {
          kind: 'circle',
          id: 'circ-O',
          center: O,
          r: Math.min(R, 900),
          step: 2,
          style: 'construction',
          width: 1.5,
        },
        { kind: 'segment', id: 'pb-a', a: Fa, b: O, step: 2, style: 'construction', dashed: true, width: 1.3 },
        { kind: 'segment', id: 'pb-b', a: Fb, b: O, step: 2, style: 'construction', dashed: true, width: 1.3 },
        { kind: 'segment', id: 'pb-c', a: Fc, b: O, step: 2, style: 'construction', dashed: true, width: 1.3 },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 2,
          label: 'O',
          labelOffset: { x: 15, y: 12 },
          style: 'primary',
          radius: 6,
        },

        // Step 3: Altitudes & Orthocenter M
        { kind: 'segment', id: 'alt-A', a: A, b: Ha, step: 3, style: 'violet', dashed: true, width: 1.4 },
        { kind: 'segment', id: 'alt-B', a: B, b: Hb, step: 3, style: 'violet', dashed: true, width: 1.4 },
        { kind: 'segment', id: 'alt-C', a: C, b: Hc, step: 3, style: 'violet', dashed: true, width: 1.4 },
        { kind: 'segment', id: 'alt-AM', a: A, b: M, step: 3, style: 'violet', dashed: true, width: 1.2 },
        { kind: 'segment', id: 'alt-BM', a: B, b: M, step: 3, style: 'violet', dashed: true, width: 1.2 },
        { kind: 'segment', id: 'alt-CM', a: C, b: M, step: 3, style: 'violet', dashed: true, width: 1.2 },
        {
          kind: 'point',
          id: 'pt-M',
          p: M,
          step: 3,
          label: 'M',
          labelOffset: { x: -16, y: -12 },
          style: 'violet',
          radius: 6,
        },

        // Step 4: Euler Line!
        ...(dist(O, M) > 2
          ? [
              {
                kind: 'line' as const,
                id: 'euler-line-inf',
                a: O,
                b: M,
                step: 4,
                style: 'gold' as const,
                dashed: true,
                width: 1.6,
              },
              {
                kind: 'segment' as const,
                id: 'euler-OM',
                a: O,
                b: M,
                step: 4,
                style: 'gold' as const,
                width: 4,
              },
            ]
          : []),
      ]

      return {
        elements,
        measurements: [
          { label: 'SO távolság', value: fmt(so * unitScale), accent: 'blue' },
          { label: 'SM távolság', value: fmt(sm * unitScale), accent: 'violet' },
          {
            label: 'SM / SO arány',
            value: so > 1 ? fmt(sm / so, 3) : 'egybeesik',
            accent: 'gold',
            note: so > 1 ? 'Mindig 2 : 1!' : 'Szabályos △',
          },
        ],
      }
    },
    proofIntro:
      'Miért esik mindig egy egyenesre ez a három pont, és miért pont $2:1$ az arányuk? A válasz a **középpontos hasonlóság** (kicsinyítés/nagyítás)!',
    proofSteps: [
      {
        title: '1. A középvonal-háromszög',
        explanation:
          'Kösd össze a három oldal felezőpontját ($F_a, F_b, F_c$)! Ez a kis háromszög pontosan feleakkora, mint az eredeti $ABC$, és $180^\\circ$-kal el van forgatva hozzá képest.',
        math: '\\triangle F_a F_b F_c \\text{ az } \\triangle ABC \\text{ képe az } S \\text{ középpontú } \\lambda = -\\frac{1}{2} \\text{ hasonlóságnál}',
        relatedStep: 1,
      },
      {
        title: '2. Mi lesz a magasságpont képe?',
        explanation:
          'Az $ABC$ háromszög magasságvonalai merőlegesek az oldalakra, így a kicsinyítésnél az $F_a F_b F_c$ oldalfelező merőlegeseibe, pontosabban az eredeti $ABC$ oldalfelező merőlegeseibe mennek át! Tehát a magasságpont ($M$) képe pontosan a köré írt kör középpontja ($O$)!',
        math: '\\mathcal{H}_{S, -1/2}(M) = O',
        relatedStep: 4,
      },
      {
        title: '3. Az egyenesség és a 2 : 1 arány',
        explanation:
          'Mivel $O$ az $M$ pont $S$-re vonatkozó $(-\\frac{1}{2})$-szeres képe, $O, S, M$ szükségszerűen egy egyenesen vannak, $S$ közöttük helyezkedik el, és $\\overrightarrow{SO} = -\\frac{1}{2}\\overrightarrow{SM}$.',
        math: 'SM = 2 \\cdot SO',
        relatedStep: 4,
      },
    ],
    proofConclusion:
      'Egyetlen zseniális geometriai transzformáció — az $S$ középpontú $(-1/2)$-szeres hasonlóság — egy csapásra bebizonyítja mind az Euler-egyenes létezését, mind a $2:1$ arányt!',
    funFacts: [
      {
        title: 'A 9 pontos Feuerbach-kör középpontja is rajta van!',
        body: 'Az Euler-egyenesen fekszik a híres kilencpontos kör középpontja is, mégpedig pontosan az O és M szakasz felezőpontjában!',
      },
    ],
    tryItPrompts: [
      'Formálj tompaszögű háromszöget (húzd a C pontot egészen balra)! Hova kerül O és M?',
      'Állítsd be a C csúcsot úgy, hogy a háromszög derékszögű legyen: hova esik ekkor O és M?',
    ],
    quiz: [
      {
        question: 'Ha egy háromszögben a súlypont (S) és a köré írt kör középpontja (O) 3 cm távolságra van egymástól, milyen messze van a magasságpont (M) a súlyponttól?',
        options: ['1,5 cm', '3 cm', '6 cm', '9 cm'],
        correctIndex: 2,
        explanation: 'Az Euler-egyenesen mindig SM = 2 · SO, tehát 2 · 3 cm = 6 cm.',
      },
    ],
  },
]
