import {
  add,
  angleBetweenDeg,
  angleOf,
  clamp,
  clampPoint,
  dist,
  fmt,
  norm,
  perpCCW,
  projectPointToLine,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

export const NAT_HIGH_1112_LESSONS: Lesson[] = [
  // =========================================================================
  // 10–11. ÉVFOLYAM: EGYSÉGKÖR ÉS SZÖGFÜGGVÉNYEK (0°–360°)
  // =========================================================================
  {
    id: 'unit-circle-trig',
    categoryId: 'grade-10-11',
    title: 'Egységkör és szögfüggvények (0°–360°)',
    shortTitle: 'Egységkör (sin, cos, tan)',
    subtitle: 'Forgasd körbe a P pontot az 1 sugarú körön — a koordinátái pontosan (cos α; sin α)!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Húzd végig a P pontot mind a 4 síknegyeden (0°–360°)! Élőben látod, miért pozitív a szinusz a felső, és a koszinusz a jobb oldali félsíkon, és miért igaz mindig sin²α + cos²α = 1.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 215 },
      P: { x: 472, y: 126 }, // ~36 deg on R=150
    },
    controlPoints: [
      {
        id: 'P',
        label: 'P',
        hint: 'Forgasd körbe a P pontot az egységkör mind a 4 negyedében!',
        constrain: (p, pts) => {
          const O = pts.O
          const R = 150
          const a = angleOf(O, p)
          return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
        },
      },
    ],
    steps: [
      {
        title: 'Az origó középpontú, r = 1 sugarú egységkör',
        description:
          'Az egységkör sugarát $r = 1$-nek választjuk. Így az $x$-tengely pozitív felétől mért $\\alpha$ forgásszöghöz tartozó $P$ pont átfogója pontosan $1$!',
        math: 'OP = r = 1',
      },
      {
        title: 'cos α az x-koordináta, sin α az y-koordináta!',
        description:
          'A $P$ pont vetülete az $x$-tengelyre (arany) pontosan $\\cos\\alpha$, a magassága (smaragd) pedig $\\sin\\alpha$ — előjellel együtt! Ezért működik a szinusz és koszinusz tompaszögekre és $360^\\circ$-ig minden szögre!',
        math: 'P(\\cos\\alpha;\\; \\sin\\alpha)',
        tip: 'Húzd P-t a 2., 3. és 4. síknegyedbe! Figyeld meg, hogyan vált előjelet a sin α és a cos α!',
      },
      {
        title: 'A trigonometria alaptétele: sin²α + cos²α = 1',
        description:
          'A keletkező derékszögű háromszög befogói $|\\cos\\alpha|$ és $|\\sin\\alpha|$, átfogója $1$. Püthagorasz tétele minden egyes $\\alpha$ szögre garantálja:',
        math: '\\sin^2\\alpha + \\cos^2\\alpha = 1',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 150
      const rawA = angleOf(O, pts.P)
      // Math angle: 0 at +x, increasing counter-clockwise (so mathAngle = -screenAngle)
      let deg = ((-rawA * 180) / Math.PI) % 360
      if (deg < 0) deg += 360
      const rad = (deg * Math.PI) / 180
      const cosA = Math.cos(rad)
      const sinA = Math.sin(rad)
      const P: Vec2 = { x: O.x + R * cosA, y: O.y - R * sinA }
      const Xfoot: Vec2 = { x: P.x, y: O.y }
      const tanA = Math.abs(cosA) > 0.02 ? sinA / cosA : null

      const quad =
        deg < 90 ? 'I. negyed (+; +)' : deg < 180 ? 'II. negyed (−; +)' : deg < 270 ? 'III. negyed (−; −)' : 'IV. negyed (+; −)'

      const elements: SceneElement[] = [
        // Axes
        { kind: 'segment', id: 'ax-x', a: { x: 110, y: O.y }, b: { x: 590, y: O.y }, step: 0, style: 'muted', width: 1.5 },
        { kind: 'segment', id: 'ax-y', a: { x: O.x, y: 30 }, b: { x: O.x, y: 400 }, step: 0, style: 'muted', width: 1.5 },
        { kind: 'text', id: 'lbl-1x', p: { x: O.x + R + 16, y: O.y + 15 }, text: '1', step: 0, style: 'muted', size: 12 },
        { kind: 'text', id: 'lbl-m1x', p: { x: O.x - R - 18, y: O.y + 15 }, text: '−1', step: 0, style: 'muted', size: 12 },
        { kind: 'text', id: 'lbl-1y', p: { x: O.x + 14, y: O.y - R - 12 }, text: '1', step: 0, style: 'muted', size: 12 },
        { kind: 'text', id: 'lbl-m1y', p: { x: O.x + 16, y: O.y + R + 14 }, text: '−1', step: 0, style: 'muted', size: 12 },

        // Unit circle
        { kind: 'circle', id: 'unit-circ', center: O, r: R, step: 0, style: 'primary', width: 2.2, fill: 'rgba(37, 99, 235, 0.04)' },

        // Step 2: Shaded right triangle
        { kind: 'polygon', id: 'tri-unit', points: [O, Xfoot, P], step: 2, style: 'violet', width: 0, fill: 'rgba(124, 58, 237, 0.12)' },

        // Step 1: cos (gold) and sin (emerald) segments
        {
          kind: 'segment',
          id: 'seg-cos',
          a: O,
          b: Xfoot,
          step: 1,
          style: 'gold',
          width: 4.2,
          label: `cos α = ${fmt(cosA, 2)}`,
          labelOffset: { x: 0, y: sinA >= 0 ? 22 : -22 },
        },
        {
          kind: 'segment',
          id: 'seg-sin',
          a: Xfoot,
          b: P,
          step: 1,
          style: 'emerald',
          width: 4.2,
          label: `sin α = ${fmt(sinA, 2)}`,
          labelOffset: { x: cosA >= 0 ? 52 : -52, y: 0 },
        },
        ...(Math.abs(cosA) > 0.08 && Math.abs(sinA) > 0.08
          ? [{ kind: 'rightAngle' as const, id: 'ra-unit', vertex: Xfoot, p1: O, p2: P, size: 11, step: 1, style: 'crimson' as const }]
          : []),

        // Radius OP = 1 + angle arc
        { kind: 'segment', id: 'seg-OP', a: O, b: P, step: 0, style: 'violet', width: 2.8, label: '1', labelOffset: { x: -12, y: -12 } },
        {
          kind: 'arc',
          id: 'arc-alpha',
          center: O,
          r: 36,
          startAngle: 0,
          endAngle: -rad,
          ccw: true,
          step: 0,
          style: 'violet',
          width: 2.2,
        },
        { kind: 'point', id: 'pt-O', p: O, step: 0, style: 'primary', radius: 4 },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 0,
          label: `P`,
          labelOffset: scale(norm(sub(P, O)), 20),
          style: 'crimson',
          draggableId: 'P',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'α szög', value: `${fmt(deg, 1)}°`, accent: 'violet', note: quad },
          { label: 'cos α (x)', value: fmt(cosA, 3), accent: 'gold' },
          { label: 'sin α (y)', value: fmt(sinA, 3), accent: 'emerald' },
          { label: 'tan α = sin/cos', value: tanA !== null ? fmt(tanA, 2) : '∞ (nincs)', accent: 'blue' },
          { label: 'sin²α + cos²α', value: '1,000', accent: 'crimson' },
        ],
      }
    },
    proofIntro:
      'Az egységkör zsenialitása, hogy a derékszögű háromszögekből ismert szögfüggvényeket egyetlen mozdulattal kiterjeszti minden $0^\\circ$ és $360^\\circ$ közötti szögre!',
    proofSteps: [
      {
        title: '1. Hegyesszögre megegyezik a régi definícióval',
        explanation:
          'Az I. síknegyedben ($0^\\circ < \\alpha < 90^\\circ$) az átfogó $1$, ezért $\\sin\\alpha = \\frac{y}{1} = y$ és $\\cos\\alpha = \\frac{x}{1} = x$.',
        math: '\\sin\\alpha = y_P, \\qquad \\cos\\alpha = x_P',
        relatedStep: 1,
      },
      {
        title: '2. Az alaptétel minden szögre igaz',
        explanation:
          'Mivel $P(x_P; y_P)$ rajta van az origó középpontú, $1$ sugarú körön ($x^2 + y^2 = 1^2$), azonnal adódik:',
        math: '\\cos^2\\alpha + \\sin^2\\alpha = 1',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Az egységkörön ránézésre leolvashatók a nevezetes szögek ($0^\\circ, 90^\\circ, 180^\\circ, 270^\\circ$), a szimmetriák ($\\sin(180^\\circ - \\alpha) = \\sin\\alpha$, $\\cos(180^\\circ - \\alpha) = -\\cos\\alpha$) és az előjelek!',
    funFacts: [
      {
        title: 'A szinuszhullám innen születik!',
        body: 'Ha a P pontot egyenletes sebességgel körbeforgatod az egységkörön, és az y magasságát időben felrajzolod, pontosan a hang- és rádióhullámokat leíró szinuszgörbét kapod!',
      },
    ],
    tryItPrompts: [
      'Állítsd P-t 150°-ra és 30°-ra! Hasonlítsd össze a sin α és cos α értékeket!',
      'Keresd meg azt a két szöget, ahol sin α = cos α (45° és 225°)!',
    ],
    quiz: [
      {
        question: 'Melyik síknegyedben pozitív a sin α, de negatív a cos α?',
        options: ['I. síknegyed (0°–90°)', 'II. síknegyed (90°–180°)', 'III. síknegyed (180°–270°)', 'IV. síknegyed (270°–360°)'],
        correctIndex: 1,
        explanation: 'A II. síknegyedben a P pont az x-tengely fölött (y = sin α > 0), de az y-tengelytől balra (x = cos α < 0) helyezkedik el.',
      },
    ],
  },

  // =========================================================================
  // 10–11. ÉVFOLYAM: TRIGONOMETRIKUS TERÜLETKÉPLET (T = 1/2 · a · b · sin γ)
  // =========================================================================
  {
    id: 'trig-area-formula',
    categoryId: 'grade-10-11',
    title: 'Trigonometrikus területképlet (T = ½ · a · b · sin γ)',
    shortTitle: 'Terület: ½·a·b·sin γ',
    subtitle: 'Ha két oldalt és a közbezárt szöget ismered, magasság mérése nélkül is kiszámolható a terület!',
    difficulty: 'Alap',
    durationMin: 4,
    summary:
      'Forgasd el az A csúcsot rögzített b oldalhossz mellett! Figyeld meg, hogyan változik a magasság (mₐ = b · sin γ) és a terület — és mikor lesz a terület a lehető legnagyobb!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      C: { x: 240, y: 325 },
      B: { x: 550, y: 325 },
      A: { x: 355, y: 120 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Forgasd el az A pontot a C középpontú köríven (állandó b hossz mellett)!',
        constrain: (p, pts) => {
          const C = pts.C
          const R = 215
          let a = angleOf(C, p)
          if (a > 0) a = a < Math.PI / 2 ? -0.18 : -Math.PI + 0.18
          else a = clamp(a, -Math.PI + 0.18, -0.18)
          return { x: C.x + R * Math.cos(a), y: C.y + R * Math.sin(a) }
        },
      },
    ],
    steps: [
      {
        title: 'Két adott oldal (a, b) és a közbezárt γ szög',
        description:
          'Adott az $a = CB$ alap és a rögzített hosszúságú $b = CA$ oldal, köztük a $\\gamma$ szög. Húzd az $A$ csúcsot a félköríven!',
        math: 'a = CB, \\quad b = CA, \\quad \\gamma = \\angle ACB',
      },
      {
        title: 'A magasság kifejezése szinusszal: mₐ = b · sin γ',
        description:
          'Az $A$-ból az $a$ oldal egyenesére bocsátott $m_a$ magasság az $ACH$ derékszögű háromszögből pontosan $m_a = b \\cdot \\sin\\gamma$ (tompaszögre is igaz, mert $\\sin(180^\\circ - \\gamma) = \\sin\\gamma$)!',
        math: 'm_a = b \\cdot \\sin\\gamma',
      },
      {
        title: 'Behelyettesítés a klasszikus területképletbe',
        description:
          'Beírva $m_a$-t a $T = \\frac{a \\cdot m_a}{2}$ képletbe megkapjuk a trigonometrikus területképletet! A terület pontosan akkor maximális, ha $\\gamma = 90^\\circ$ (mert ekkor $\\sin\\gamma = 1$)!',
        math: 'T = \\frac{1}{2} a \\cdot b \\cdot \\sin\\gamma',
      },
    ],
    buildScene: (pts) => {
      const C = pts.C
      const B = pts.B
      const A = pts.A
      const H = projectPointToLine(A, C, B)

      const a = dist(C, B)
      const b = dist(C, A)
      const gamma = angleBetweenDeg(C, B, A)
      const sinG = Math.sin((gamma * Math.PI) / 180)
      const unitScale = 10 / 310
      const aU = a * unitScale
      const bU = b * unitScale
      const maU = bU * sinG
      const areaU = 0.5 * aU * bU * sinG

      const elements: SceneElement[] = [
        // Guiding semicircle of constant b
        { kind: 'arc', id: 'arc-const-b', center: C, r: 215, startAngle: Math.PI, endAngle: 0, ccw: false, step: 0, style: 'construction', width: 1.4 },
        { kind: 'polygon', id: 'tri-area', points: [C, B, A], step: 0, style: 'primary', width: 2.5, fill: 'rgba(37, 99, 235, 0.12)' },
        { kind: 'segment', id: 'seg-a', a: C, b: B, step: 0, style: 'primary', width: 3.2, label: `a = ${fmt(aU)}`, labelOffset: { x: 0, y: 24 } },
        { kind: 'segment', id: 'seg-b', a: C, b: A, step: 0, style: 'emerald', width: 3.2, label: `b = ${fmt(bU)}`, labelOffset: scale(perpCCW(norm(sub(A, C))), 24) },
        { kind: 'angleArc', id: 'ang-g', vertex: C, p1: B, p2: A, r: 36, step: 0, label: `${fmt(gamma, 1)}°`, style: 'gold' },

        // Step 1: Altitude m_a = b sin gamma
        ...(H.x < C.x
          ? [{ kind: 'segment' as const, id: 'ext-HC', a: H, b: C, step: 1, style: 'muted' as const, dashed: true, width: 1.6 }]
          : []),
        {
          kind: 'segment',
          id: 'seg-ma',
          a: A,
          b: H,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 2.6,
          label: `mₐ = b·sinγ = ${fmt(maU)}`,
          labelOffset: { x: 64, y: 0 },
        },
        { kind: 'rightAngle', id: 'ra-H', vertex: H, p1: B, p2: A, size: 12, step: 1, style: 'crimson' },

        { kind: 'point', id: 'pt-C', p: C, step: 0, label: 'C', labelOffset: { x: -16, y: 16 }, style: 'primary' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: 16, y: 16 }, style: 'primary' },
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: scale(norm(sub(A, C)), 20), style: 'crimson', draggableId: 'A' },
      ]

      return {
        elements,
        measurements: [
          { label: 'γ szög', value: `${fmt(gamma, 1)}°`, accent: 'gold' },
          { label: 'sin γ', value: fmt(sinG, 3), accent: 'violet' },
          { label: 'Magasság (b·sinγ)', value: fmt(maU), accent: 'emerald' },
          { label: 'Terület (½ab·sinγ)', value: fmt(areaU), accent: 'blue' },
        ],
      }
    },
    proofIntro:
      'Egyetlen helyettesítés az általános iskolából ismert $T = \\frac{a \\cdot m_a}{2}$ képletbe!',
    proofSteps: [
      {
        title: '1. Magasság a szinusz definíciójából',
        explanation:
          'Az $ACH$ derékszögű háromszögben $\\sin\\gamma = \\frac{m_a}{b}$, ahonnan $m_a = b \\cdot \\sin\\gamma$.',
        math: 'm_a = b \\cdot \\sin\\gamma',
        relatedStep: 1,
      },
      {
        title: '2. Területképlet',
        explanation:
          'Behelyettesítve a $T = \\frac{a \\cdot m_a}{2}$ képletbe:',
        math: 'T = \\frac{a \\cdot b \\cdot \\sin\\gamma}{2}',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Két adott hosszúságú oldal ($a$ és $b$) esetén a háromszög területe pontosan akkor a legnagyobb, ha a közbezárt szög $90^\\circ$ ($\\sin 90^\\circ = 1$).',
    funFacts: [
      {
        title: 'Szabályos háromszög területe egy pillanat alatt!',
        body: 'Ha a = b és γ = 60° (sin 60° = √3 / 2), azonnal visszakapjuk a híres T = (a² · √3) / 4 képletet!',
      },
    ],
    tryItPrompts: [
      'Húzd A-t pontosan C fölé (γ = 90°), és nézd meg a maximális területet! Utána próbáld ki 30°-nál és 150°-nál: pontosan megegyezik a kettő!',
    ],
    quiz: [
      {
        question: 'Egy háromszög két oldala 8 cm és 10 cm, a közbezárt szögük 30°. Mekkora a területe?',
        options: ['20 cm²', '40 cm²', '69,3 cm²', '80 cm²'],
        correctIndex: 0,
        explanation: 'Mivel sin(30°) = 0,5, a terület T = ½ · 8 · 10 · 0,5 = 20 cm².',
      },
    ],
  },

  // =========================================================================
  // 11–12. ÉVFOLYAM: AZ EGYENES EGYENLETE (NORMÁLVEKTOR ÉS MEREDEKSÉG)
  // =========================================================================
  {
    id: 'line-equation',
    categoryId: 'grade-11-12',
    title: 'Az egyenes egyenlete (Normálvektor és meredekség)',
    shortTitle: 'Az egyenes egyenlete',
    subtitle: 'Normálvektoros egyenlet (Ax + By = C) és meredekséges alak (y = mx + b) élő koordinátarendszerben',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd el az egyenes P₀(x₀; y₀) pontját és a rá merőleges n(A; B) normálvektort! Azonnal látod, hogyan frissül egyszerre az Ax + By = C normálvektoros és az y = mx + b meredekséges egyenlet.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      P0: { x: 386, y: 191 }, // (1; 1)
      Ntip: { x: 422, y: 119 }, // n = (1; 2) from P0 -> slope = -1/2
    },
    controlPoints: [
      {
        id: 'P0',
        label: 'P₀',
        hint: 'Húzd a P₀(x₀; y₀) pontot az egyenes eltolásához!',
        constrain: (p) => {
          const ox = 350
          const oy = 227
          const c = clampPoint(p, 170, 530, 83, 371)
          return {
            x: ox + Math.round((c.x - ox) / 36) * 36,
            y: oy + Math.round((c.y - oy) / 36) * 36,
          }
        },
      },
      {
        id: 'Ntip',
        label: 'n',
        hint: 'Húzd az n normálvektor csúcsát az egyenes elforgatásához!',
        constrain: (p, pts) => {
          const ox = 350
          const oy = 227
          const c = clampPoint(p, 110, 590, 47, 389)
          const snapped = {
            x: ox + Math.round((c.x - ox) / 36) * 36,
            y: oy + Math.round((c.y - oy) / 36) * 36,
          }
          return dist(snapped, pts.P0) < 20 ? pts.Ntip : snapped
        },
      },
    ],
    steps: [
      {
        title: 'Egy pont P₀(x₀; y₀) és egy n(A; B) normálvektor',
        description:
          'A síkban egy egyenest egyértelműen meghatároz egy $P_0(x_0; y_0)$ pontja és egy rá **merőleges** $\\vec{n}(A; B)$ normálvektor!',
        math: '\\vec{n}(A; B) \\perp e',
      },
      {
        title: 'Merőlegesség skaláris szorzattal → Ax + By = Ax₀ + By₀',
        description:
          'Az egyenes bármely $P(x; y)$ pontjára a $\\overrightarrow{P_0P}(x - x_0;\\; y - y_0)$ vektor merőleges $\\vec{n}(A; B)$-re, így skaláris szorzatuk $0$!',
        math: 'A(x - x_0) + B(y - y_0) = 0 \\;\\Longleftrightarrow\\; Ax + By = Ax_0 + By_0',
      },
      {
        title: 'Meredekséges alak (y = mx + b) és tengelymetszet',
        description:
          'Ha $B \\ne 0$, akkor $y$-ra rendezve megkapjuk a függvényből ismert $y = mx + b$ alakot, ahol $m = -\\frac{A}{B}$ a meredekség (egy egység jobbra → $m$ egység fel/le), $b$ pedig az $y$-tengelymetszet!',
        math: 'y = mx + b, \\qquad m = -\\frac{A}{B}',
      },
    ],
    buildScene: (pts) => {
      const origin: Vec2 = { x: 350, y: 227 }
      const unit = 36
      const P0 = pts.P0
      const Ntip = pts.Ntip

      const x0 = Math.round((P0.x - origin.x) / unit)
      const y0 = Math.round((origin.y - P0.y) / unit)
      const A = Math.round((Ntip.x - P0.x) / unit)
      const B = Math.round((P0.y - Ntip.y) / unit)
      const C = A * x0 + B * y0

      // Direction vector v = (B; -A) in math coords -> in screen coords: (B, A)
      const dirScreen = norm({ x: B, y: A })
      const P1 = add(P0, scale(dirScreen, 120))
      const slope = B !== 0 ? -A / B : null
      const yInt = B !== 0 ? C / B : null

      const normEq = `${A}x ${B >= 0 ? '+' : '−'} ${Math.abs(B)}y = ${C}`
      const slopeEq =
        slope !== null && yInt !== null
          ? `y = ${fmt(slope, 2)}x ${yInt >= 0 ? '+' : '−'} ${fmt(Math.abs(yInt), 2)}`
          : `x = ${x0} (függőleges)`

      const elements: SceneElement[] = [
        // Axes
        { kind: 'segment', id: 'ax-x', a: { x: 35, y: origin.y }, b: { x: 665, y: origin.y }, step: 0, style: 'muted', width: 1.6 },
        { kind: 'segment', id: 'ax-y', a: { x: origin.x, y: 20 }, b: { x: origin.x, y: 410 }, step: 0, style: 'muted', width: 1.6 },
        { kind: 'text', id: 'lbl-x', p: { x: 676, y: origin.y }, text: 'x', step: 0, style: 'muted', size: 13, italic: true },
        { kind: 'text', id: 'lbl-y', p: { x: origin.x + 14, y: 26 }, text: 'y', step: 0, style: 'muted', size: 13, italic: true },

        // Step 1: The line e
        { kind: 'line', id: 'line-e', a: P0, b: P1, step: 1, style: 'primary', width: 3 },
        { kind: 'rightAngle', id: 'ra-n', vertex: P0, p1: Ntip, p2: P1, size: 13, step: 1, style: 'crimson' },

        // Step 2: Y-intercept marker if visible
        ...(yInt !== null && Math.abs(yInt) <= 5
          ? [
              {
                kind: 'point' as const,
                id: 'pt-yint',
                p: { x: origin.x, y: origin.y - yInt * unit },
                step: 2,
                label: `b = ${fmt(yInt, 1)}`,
                labelOffset: { x: -34, y: -12 },
                style: 'emerald' as const,
                radius: 5.5,
              },
            ]
          : []),

        // Step 0: Normal vector n from P0
        { kind: 'segment', id: 'vec-n', a: P0, b: Ntip, step: 0, style: 'gold', width: 3.4 },
        {
          kind: 'point',
          id: 'pt-P0',
          p: P0,
          step: 0,
          label: `P₀(${x0}; ${y0})`,
          labelOffset: { x: -24, y: 22 },
          style: 'crimson',
          draggableId: 'P0',
        },
        {
          kind: 'point',
          id: 'pt-N',
          p: Ntip,
          step: 0,
          label: `n(${A}; ${B})`,
          labelOffset: { x: 24, y: -16 },
          style: 'gold',
          draggableId: 'Ntip',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Normálvektor n(A; B)', value: `(${A}; ${B})`, accent: 'gold' },
          { label: 'Normálvektoros egyenlet', value: normEq, accent: 'blue' },
          { label: 'Meredekséges alak', value: slopeEq, accent: 'emerald' },
          { label: 'Meredekség (m)', value: slope !== null ? fmt(slope, 2) : '∞', accent: 'violet' },
        ],
      }
    },
    proofIntro:
      'Ez az érettségi koordinátageometria leggyakrabban használt levezetése — egyetlen skaláris szorzatból születik!',
    proofSteps: [
      {
        title: '1. A merőlegességi feltétel felírása',
        explanation:
          'Az egyenesen fekvő tetszőleges $P(x; y)$ pontra $\\overrightarrow{P_0P} = (x - x_0;\\; y - y_0)$ merőleges a $\\vec{n}(A; B)$ normálvektorra:',
        math: '\\vec{n} \\cdot \\overrightarrow{P_0P} = A(x - x_0) + B(y - y_0) = 0',
        relatedStep: 1,
      },
      {
        title: '2. Rendezés normálvektoros és meredekséges alakra',
        explanation:
          'Kibontva és a konstansokat jobb oldalra rendezve: $Ax + By = Ax_0 + By_0$. Innen $B \\ne 0$ esetén $y$-t kifejezve:',
        math: 'y = -\\frac{A}{B}x + \\frac{Ax_0 + By_0}{B} = mx + b',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Az $Ax + By = C$ egyenletből azonnal leolvasható a merőleges normálvektor $\\vec{n}(A; B)$ és a párhuzamos irányvektor $\\vec{v}(-B; A)$!',
    funFacts: [
      {
        title: 'Párhuzamos és merőleges egyenesek villámtrükkje',
        body: 'Két egyenes párhuzamos, ha a normálvektoraik párhuzamosak (ugyanaz az Ax + By bal oldal!), és merőlegesek, ha a két normálvektor skaláris szorzata 0 (vagy m₁ · m₂ = −1)!',
      },
    ],
    tryItPrompts: [
      'Húzd az n pontot függőlegesen P₀ fölé (A = 0): milyen lesz az egyenes?',
      'Húzd az n pontot vízszintesen P₀ mellé (B = 0): ekkor függőleges x = konstans egyenest kapsz!',
    ],
    quiz: [
      {
        question: 'Mi a normálvektora és meredeksége a 3x + 2y = 8 egyenletű egyenesnek?',
        options: [
          'n(3; 2), m = −1,5',
          'n(2; 3), m = 1,5',
          'n(3; −2), m = 1,5',
          'n(3; 2), m = 4',
        ],
        correctIndex: 0,
        explanation: 'Az x és y együtthatói adják a normálvektort: n(3; 2). Rendezve y = −1,5x + 4, tehát m = −3/2 = −1,5.',
      },
    ],
  },

  // =========================================================================
  // 11–12. ÉVFOLYAM: KÚPSZELETEK — A PARABOLA FÓKUSZ-VEZÉREGYENES DEFINÍCIÓJA
  // =========================================================================
  {
    id: 'conic-parabola',
    categoryId: 'grade-11-12',
    title: 'A parabola — Fókuszpont és vezéregyenes',
    shortTitle: 'Parabola (fókusz & vezéregyenes)',
    subtitle: 'A sík azon pontjainak halmaza, amelyek egyenlő távolságra vannak az F fókuszponttól és a d vezéregyenestől!',
    difficulty: 'Haladó',
    durationMin: 6,
    summary:
      'Csúsztasd végig a P pontot a parabola ívén, és állítsd az F fókuszpont távolságát! Minden helyzetben pontosan PF = PD — innen származik a parabolatükrök fókuszáló csodája is.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      Px: { x: 470, y: 200 },
    },
    controlPoints: [
      {
        id: 'Px',
        label: 'P',
        hint: 'Húzd balra-jobbra a P pontot végig a parabola mentén!',
        constrain: (p) => clampPoint(p, 145, 555, 50, 340),
      },
    ],
    extraSlider: {
      label: 'Fókusztávolság (p/2)',
      min: 10,
      max: 30,
      step: 2,
      defaultValue: 18,
      formatValue: (v) => `f = ${fmt(v / 10, 1)}`,
    },
    steps: [
      {
        title: 'Az F(0; f) fókuszpont és a d vezéregyenes (y = −f)',
        description:
          'Veszünk egy $F(0; f)$ fókuszpontot és az $x$-tengely alatt $f$ távolságra egy vízszintes $d$ vezéregyenest ($y = -f$). A parabola csúcspontja pontosan félúton, az origóban $(0; 0)$ van!',
        math: 'F(0; f), \\qquad d:\\; y = -f',
      },
      {
        title: 'Egyenlő távolságok: PF = PD!',
        description:
          'Húzd a $P$ pontot bárhová a parabolán! A fókuszponttól mért $PF$ (arany) távolsága és a vezéregyenesre bocsátott $PD$ merőleges (smaragd) hossza **mindig hajszálpontosan egyenlő**!',
        math: 'PF = PD',
      },
      {
        title: 'A parabola egyenlete: y = x² / (4f)',
        description:
          'A $PF^2 = PD^2$ egyenlőséget koordinátákkal felírva és négyzetre emelve megkapjuk a másodfokú függvényből már ismert parabola egyenletét!',
        math: 'x^2 + (y - f)^2 = (y + f)^2 \\;\\Longrightarrow\\; y = \\frac{1}{4f} x^2',
      },
    ],
    buildScene: (pts, fSlider) => {
      const origin: Vec2 = { x: 350, y: 295 }
      const unit = 40
      const f = (fSlider || 18) / 10 // focal distance in units (1.0 .. 3.0)
      const F: Vec2 = { x: origin.x, y: origin.y - f * unit }
      const dY = origin.y + f * unit

      // Compute P cleanly ON the parabola using Px.x!
      const pxUnits = clamp((pts.Px.x - origin.x) / unit, -5.2, 5.2)
      const pyUnits = (pxUnits * pxUnits) / (4 * f)
      const P: Vec2 = { x: origin.x + pxUnits * unit, y: origin.y - pyUnits * unit }
      const D: Vec2 = { x: P.x, y: dY }

      const pfU = Math.hypot(pxUnits, pyUnits - f)
      const pdU = pyUnits + f

      // Build smooth parabola curve out of short segments
      const curveSegs: SceneElement[] = []
      const xMin = -5.6
      const xMax = 5.6
      const stepsN = 44
      for (let i = 0; i < stepsN; i++) {
        const x1 = xMin + ((xMax - xMin) * i) / stepsN
        const x2 = xMin + ((xMax - xMin) * (i + 1)) / stepsN
        const y1 = (x1 * x1) / (4 * f)
        const y2 = (x2 * x2) / (4 * f)
        const p1: Vec2 = { x: origin.x + x1 * unit, y: origin.y - y1 * unit }
        const p2: Vec2 = { x: origin.x + x2 * unit, y: origin.y - y2 * unit }
        if (p1.y < 10 && p2.y < 10) continue
        curveSegs.push({
          kind: 'segment',
          id: `parab-${i}`,
          a: p1,
          b: p2,
          step: 0,
          style: 'primary',
          width: 2.8,
        })
      }

      const elements: SceneElement[] = [
        // Axes
        { kind: 'segment', id: 'ax-x', a: { x: 45, y: origin.y }, b: { x: 655, y: origin.y }, step: 0, style: 'muted', width: 1.4 },
        { kind: 'segment', id: 'ax-y', a: { x: origin.x, y: 20 }, b: { x: origin.x, y: 405 }, step: 0, style: 'muted', width: 1.4 },
        // Directrix d
        { kind: 'segment', id: 'directrix-d', a: { x: 55, y: dY }, b: { x: 645, y: dY }, step: 0, style: 'violet', dashed: true, width: 2.3 },
        { kind: 'text', id: 'lbl-d', p: { x: 118, y: dY + 16 }, text: `d: y = −${fmt(f, 1)}`, step: 0, style: 'violet', size: 12.5 },

        ...curveSegs,

        // Step 1: PF and PD equal segments
        {
          kind: 'segment',
          id: 'seg-PF',
          a: P,
          b: F,
          step: 1,
          style: 'gold',
          width: 3.2,
          ticks: 1,
          label: `PF = ${fmt(pfU, 2)}`,
          labelOffset: { x: 0, y: -16 },
        },
        {
          kind: 'segment',
          id: 'seg-PD',
          a: P,
          b: D,
          step: 1,
          style: 'emerald',
          width: 3.2,
          ticks: 1,
          label: `PD = ${fmt(pdU, 2)}`,
          labelOffset: { x: 42, y: 0 },
        },
        { kind: 'rightAngle', id: 'ra-D', vertex: D, p1: { x: D.x - 40, y: dY }, p2: P, size: 11, step: 1, style: 'crimson' },
        { kind: 'point', id: 'pt-D', p: D, step: 1, label: 'D', labelOffset: { x: 0, y: 16 }, style: 'emerald', radius: 4.8 },

        // Focus & Vertex & Draggable P
        { kind: 'point', id: 'pt-V', p: origin, step: 0, label: 'O', labelOffset: { x: -14, y: 15 }, style: 'muted', radius: 4 },
        { kind: 'point', id: 'pt-F', p: F, step: 0, label: `F(0; ${fmt(f, 1)})`, labelOffset: { x: -42, y: -10 }, style: 'gold', radius: 6 },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 0,
          label: 'P',
          labelOffset: { x: 16, y: -16 },
          style: 'crimson',
          draggableId: 'Px',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'PF távolság', value: fmt(pfU, 2), accent: 'gold' },
          { label: 'PD távolság', value: fmt(pdU, 2), accent: 'emerald', note: '= PF' },
          { label: 'Fókusz (0; f)', value: `(0; ${fmt(f, 1)})`, accent: 'violet' },
          { label: 'Egyenlet', value: `y = ${fmt(1 / (4 * f), 3)}·x²`, accent: 'blue' },
        ],
      }
    },
    proofIntro:
      'A parabola algebrai egyenlete ($y = ax^2$) közvetlenül a geometriai $PF = PD$ definícióból következik!',
    proofSteps: [
      {
        title: '1. A PF és PD távolságok felírása',
        explanation:
          'A $P(x; y)$ pont távolsága az $F(0; f)$ fókusztól $\\sqrt{x^2 + (y - f)^2}$, a vízszintes $y = -f$ vezéregyenestől pedig $y + f$.',
        math: '\\sqrt{x^2 + (y - f)^2} = y + f',
        relatedStep: 1,
      },
      {
        title: '2. Négyzetre emelés és egyszerűsítés',
        explanation:
          'Mindkét oldalt négyzetre emelve az $y^2$ és $f^2$ tagok kiesnek:',
        math: 'x^2 + y^2 - 2fy + f^2 = y^2 + 2fy + f^2 \\;\\Longrightarrow\\; x^2 = 4fy \\;\\Longrightarrow\\; y = \\frac{1}{4f}x^2',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Minél közelebb van az $F$ fókuszpont a csúcshoz (kisebb $f$), annál „meredekebb” a parabola; minél messzebb van, annál laposabb!',
    funFacts: [
      {
        title: 'Parabolaantenna és fényszóró',
        body: 'A parabola minden tengellyel párhuzamosan érkező fénysugarat vagy rádiójelet pontosan az F fókuszpontba ver vissza — ezért parabola alakúak a műholdvevők és az autók reflektorai!',
      },
    ],
    tryItPrompts: [
      'Húzd P-t egészen balra és jobbra: ellenőrizd, hogy PF és PD minden pontban hajszálpontosan megegyezik!',
      'Állítsd a fókusztávolság csúszkát: mi történik a parabola nyílásával?',
    ],
    quiz: [
      {
        question: 'Ha egy origó csúcsú parabola fókusza F(0; 2), mi a vezéregyenesének egyenlete?',
        options: ['y = 2', 'y = −2', 'y = −4', 'x = −2'],
        correctIndex: 1,
        explanation: 'A csúcspont (0; 0) pontosan félúton van a fókusz (y = +2) és a vezéregyenes között, ezért a vezéregyenes y = −2.',
      },
    ],
  },
]
