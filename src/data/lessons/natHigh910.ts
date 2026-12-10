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
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

function onCircle(p: Vec2, O: Vec2, R: number): Vec2 {
  const a = angleOf(O, p)
  return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
}

export const NAT_HIGH_910_LESSONS: Lesson[] = [
  // =========================================================================
  // 9–10. ÉVFOLYAM: MAGASSÁGTÉTEL ÉS BEFOGÓTÉTEL (EUKLIDÉSZ TÉTELEI)
  // =========================================================================
  {
    id: 'altitude-leg-theorems',
    categoryId: 'grade-9-10',
    title: 'Magasságtétel és befogótétel (Euklidész tételei)',
    shortTitle: 'Magasság- & befogótétel',
    subtitle: 'A derékszögű háromszög magassága két hasonló derékszögű háromszögre bontja a nagyot: m² = p · q és a² = c · q!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd a C csúcsot a félköríven! A T talppont p és q részekre osztja a c átfogót — élőben ellenőrizheted, hogy az m magasság mindig a p és q mértani közepe (m = √(p·q))!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 315 },
      C: { x: 242.5, y: 128.8 },
    },
    controlPoints: [
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd végig a C csúcsot a félkörön p és q arányának változtatásához!',
        constrain: (p, pts) => {
          const O = pts.O
          const R = 215
          let a = angleOf(O, p)
          if (a > 0) a = a < Math.PI / 2 ? -0.22 : -Math.PI + 0.22
          else a = clamp(a, -Math.PI + 0.22, -0.22)
          return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
        },
      },
    ],
    steps: [
      {
        title: 'ABC derékszögű háromszög (γ = 90°) és c átfogó',
        description:
          'Veszünk egy $ABC$ derékszögű háromszöget (a Thalész-félkör biztosítja, hogy $\\angle ACB = 90^\\circ$ maradjon, bárhova húzod $C$-t!).',
        math: 'c = AB, \\qquad \\angle ACB = 90^\\circ',
      },
      {
        title: 'Az m magasság és az átfogó két szelete (p és q)',
        description:
          'A $C$ csúcsból merőlegest bocsátunk a $c$ átfogóra ($T$ talppont). Így a $c$ átfogó két szeletre bomlik: $p = AT$ és $q = TB$ ($p + q = c$).',
        math: 'p + q = c, \\qquad CT = m \\perp AB',
      },
      {
        title: 'Három hasonló háromszög → Magasságtétel és befogótétel!',
        description:
          'A kis $ATC$, a jobb oldali $CTB$ és a nagy $ACB$ háromszög szögei megegyeznek ($\\alpha, \\beta, 90^\\circ$), tehát **hasonlóak**! Oldalaik arányából azonnal adódik a két tétel:',
        math: 'm^2 = p \\cdot q \\quad (\\text{Magasságtétel}), \\qquad b^2 = c \\cdot p, \\quad a^2 = c \\cdot q \\quad (\\text{Befogótétel})',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 215
      const A: Vec2 = { x: O.x - R, y: O.y }
      const B: Vec2 = { x: O.x + R, y: O.y }
      let rawA = angleOf(O, pts.C)
      if (rawA > 0) rawA = rawA < Math.PI / 2 ? -0.22 : -Math.PI + 0.22
      const safeA = clamp(rawA, -Math.PI + 0.22, -0.22)
      const C: Vec2 = { x: O.x + R * Math.cos(safeA), y: O.y + R * Math.sin(safeA) }
      const T: Vec2 = { x: C.x, y: O.y }

      const unitScale = 10 / (2 * R)
      const cU = 2 * R * unitScale
      const pU = dist(A, T) * unitScale
      const qU = dist(T, B) * unitScale
      const mU = dist(C, T) * unitScale
      const bU = dist(A, C) * unitScale
      const aU = dist(B, C) * unitScale

      const elements: SceneElement[] = [
        // Step 0: Thales semicircle + right triangle
        {
          kind: 'arc',
          id: 'semi-thales',
          center: O,
          r: R,
          startAngle: Math.PI,
          endAngle: 0,
          ccw: false,
          step: 0,
          style: 'construction',
          width: 1.6,
        },
        {
          kind: 'polygon',
          id: 'tri-left',
          points: [A, T, C],
          step: 2,
          style: 'gold',
          width: 0,
          fill: 'rgba(217, 119, 6, 0.14)',
        },
        {
          kind: 'polygon',
          id: 'tri-right',
          points: [T, B, C],
          step: 2,
          style: 'emerald',
          width: 0,
          fill: 'rgba(5, 150, 105, 0.14)',
        },
        {
          kind: 'segment',
          id: 'seg-b',
          a: A,
          b: C,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `b = ${fmt(bU)}`,
          labelOffset: scale(perpCCW(norm(sub(C, A))), 22),
        },
        {
          kind: 'segment',
          id: 'seg-a',
          a: B,
          b: C,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `a = ${fmt(aU)}`,
          labelOffset: scale(perpCCW(norm(sub(C, B))), -22),
        },
        {
          kind: 'segment',
          id: 'seg-c',
          a: A,
          b: B,
          step: 0,
          style: 'muted',
          width: 2.5,
        },
        { kind: 'rightAngle', id: 'ra-C', vertex: C, p1: A, p2: B, size: 14, step: 0, style: 'crimson' },

        // Step 1: Altitude m and hypotenuse segments p, q
        {
          kind: 'segment',
          id: 'seg-p',
          a: A,
          b: T,
          step: 1,
          style: 'gold',
          width: 4.5,
          label: `p = ${fmt(pU)}`,
          labelOffset: { x: 0, y: 24 },
        },
        {
          kind: 'segment',
          id: 'seg-q',
          a: T,
          b: B,
          step: 1,
          style: 'emerald',
          width: 4.5,
          label: `q = ${fmt(qU)}`,
          labelOffset: { x: 0, y: 24 },
        },
        {
          kind: 'segment',
          id: 'seg-m',
          a: C,
          b: T,
          step: 1,
          style: 'violet',
          width: 3.2,
          label: `m = ${fmt(mU)}`,
          labelOffset: { x: 38, y: 0 },
        },
        { kind: 'rightAngle', id: 'ra-T', vertex: T, p1: B, p2: C, size: 13, step: 1, style: 'violet' },
        { kind: 'point', id: 'pt-T', p: T, step: 1, label: 'T', labelOffset: { x: 0, y: -16 }, style: 'violet', radius: 5.5 },

        // Vertices
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: { x: -18, y: 6 }, style: 'primary' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: 18, y: 6 }, style: 'primary' },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: scale(norm(sub(C, O)), 22),
          style: 'crimson',
          draggableId: 'C',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'm² (magasság²)', value: fmt(mU * mU), accent: 'violet' },
          { label: 'p · q szorzat', value: fmt(pU * qU), accent: 'gold', note: '= m²' },
          { label: 'b² = c · p', value: `${fmt(bU * bU)} = ${fmt(cU * pU)}`, accent: 'blue' },
          { label: 'a² = c · q', value: `${fmt(aU * aU)} = ${fmt(cU * qU)}`, accent: 'emerald' },
        ],
      }
    },
    proofIntro:
      'Euklidész két tétele a háromszögek hasonlóságának legszebb alkalmazása — sőt, a két befogótétel összeadásával egy sorból megkapjuk a Püthagorasz-tételt is ($a^2 + b^2 = c(q + p) = c^2$)!',
    proofSteps: [
      {
        title: '1. Az ATC és CTB háromszögek hasonlósága (Magasságtétel)',
        explanation:
          'Mindkét rész-háromszög derékszögű, hegyesszögeik pedig $\\alpha$ és $\\beta = 90^\\circ - \\alpha$. Ezért $\\triangle ATC \\sim \\triangle CTB$, megfelelő befogóik aránya egyenlő:',
        math: '\\frac{m}{p} = \\frac{q}{m} \\;\\Longrightarrow\\; m^2 = p \\cdot q \\;\\Longrightarrow\\; m = \\sqrt{p \\cdot q}',
        relatedStep: 2,
      },
      {
        title: '2. A nagy és kis háromszög hasonlósága (Befogótétel)',
        explanation:
          'Mivel $\\triangle ATC \\sim \\triangle ACB$, a hosszabb/rövidebb oldalak arányából:',
        math: '\\frac{b}{p} = \\frac{c}{b} \\;\\Longrightarrow\\; b^2 = c \\cdot p, \\qquad \\text{és hasonlóan } a^2 = c \\cdot q',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A magasságtétellel körzővel és vonalzóval bármely két szakasz mértani közepét ($\\sqrt{pq}$) meg tudjuk szerkeszteni — például $\\sqrt{2}$-t, $\\sqrt{3}$-at vagy $\\sqrt{5}$-öt!',
    funFacts: [
      {
        title: 'Így szerkeszthető meg √n körzővel!',
        body: 'Ha felmérsz egymás mellé egy p = 1 és egy q = n hosszú szakaszt, majd Thalész-félkört rajzolsz föléjük, a találkozási pontban emelt merőleges hossza pontosan m = √(1 · n) = √n lesz!',
      },
    ],
    tryItPrompts: [
      'Húzd a C pontot pontosan középre (p = q = 5): mennyi ekkor a magasság m? (A kör sugara!)',
      'Húzd C-t úgy, hogy p ≈ 2 és q ≈ 8 legyen: figyeld meg, hogy m = √(2 · 8) = 4,00!',
    ],
    quiz: [
      {
        question: 'Egy derékszögű háromszög átfogóját a magasság 4 cm és 9 cm hosszú szeletekre osztja. Mekkora a magasság (m)?',
        options: ['5 cm', '6 cm', '6,5 cm', '13 cm'],
        correctIndex: 1,
        explanation: 'A magasságtétel szerint m = √(p · q) = √(4 · 9) = √36 = 6 cm.',
      },
    ],
  },

  // =========================================================================
  // 9–10. ÉVFOLYAM: HÚRNÉGYSZÖGEK TÉTELE (α + γ = 180°)
  // =========================================================================
  {
    id: 'cyclic-tangential-quads',
    categoryId: 'grade-9-10',
    title: 'Húrnégyszögek tétele (Szemközti szögek = 180°)',
    shortTitle: 'Húrnégyszögek tétele',
    subtitle: 'Egy konvex négyszög pontosan akkor írható körbe, ha szemközti szögeinek összege 180°!',
    difficulty: 'Közép',
    durationMin: 5,
    summary:
      'Húzd körbe mind a 4 csúcsot (A, B, C, D) a körvonalon! Bármilyen furcsa négyszöget formálsz belőlük, a szemközti α + γ és β + δ szögek összege mindig hajszálpontosan 180,0° marad.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 215 },
      A: { x: 215, y: 310 },
      B: { x: 475, y: 320 },
      C: { x: 495, y: 135 },
      D: { x: 255, y: 80 },
    },
    controlPoints: [
      { id: 'A', label: 'A', constrain: (p, pts) => onCircle(p, pts.O, 165) },
      { id: 'B', label: 'B', constrain: (p, pts) => onCircle(p, pts.O, 165) },
      { id: 'C', label: 'C', constrain: (p, pts) => onCircle(p, pts.O, 165) },
      { id: 'D', label: 'D', constrain: (p, pts) => onCircle(p, pts.O, 165) },
    ],
    steps: [
      {
        title: 'Körbe írt négyszög (húrnégyszög)',
        description:
          'Veszünk egy $O$ középpontú kört és rajta négy pontot ($A, B, C, D$) körüljárási sorrendben. Mivel a négyszög minden oldala a kör egy-egy húrja, **húrnégyszögnek** nevezzük!',
      },
      {
        title: 'A BD átlóhoz tartozó két középponti szög (2α és 2γ)',
        description:
          'Kössük össze $O$-t a $B$ és $D$ csúcsokkal! A kerületi és középponti szögek tétele szerint az $A$-nál lévő $\\alpha$ szög a $2\\alpha$ középponti szög fele, a szemközti $C$-nél lévő $\\gamma$ szög pedig a másik oldalról kiegészítő $2\\gamma$ középponti szög fele!',
        math: '2\\alpha + 2\\gamma = 360^\\circ',
      },
      {
        title: 'Szemközti szögek összege: α + γ = 180° és β + δ = 180°!',
        description:
          'A $2\\alpha + 2\\gamma = 360^\\circ$ egyenletet $2$-vel osztva kapjuk a húrnégyszögek alaptételét: $\\alpha + \\gamma = 180^\\circ$, és hasonlóan $\\beta + \\delta = 180^\\circ$!',
        math: '\\alpha + \\gamma = \\beta + \\delta = 180^\\circ',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 165
      // Sort vertices counter-clockwise around O so the quad never self-intersects even when dragged!
      const raw = [
        { id: 'A', p: onCircle(pts.A, O, R) },
        { id: 'B', p: onCircle(pts.B, O, R) },
        { id: 'C', p: onCircle(pts.C, O, R) },
        { id: 'D', p: onCircle(pts.D, O, R) },
      ].sort((u, v) => angleOf(O, u.p) - angleOf(O, v.p))

      const [v0, v1, v2, v3] = raw
      const a0 = angleBetweenDeg(v0.p, v3.p, v1.p)
      const a1 = angleBetweenDeg(v1.p, v0.p, v2.p)
      const a2 = angleBetweenDeg(v2.p, v1.p, v3.p)
      const a3 = angleBetweenDeg(v3.p, v2.p, v0.p)
      const out = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 22)

      const elements: SceneElement[] = [
        { kind: 'circle', id: 'circ-cyc', center: O, r: R, step: 0, style: 'primary', width: 2 },
        {
          kind: 'polygon',
          id: 'quad-cyc',
          points: [v0.p, v1.p, v2.p, v3.p],
          step: 0,
          style: 'primary',
          width: 2.6,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        // Step 1: Radii to opposite diagonal vertices v1, v3
        { kind: 'segment', id: 'rad-1', a: O, b: v1.p, step: 1, style: 'violet', dashed: true, width: 2 },
        { kind: 'segment', id: 'rad-3', a: O, b: v3.p, step: 1, style: 'violet', dashed: true, width: 2 },
        { kind: 'point', id: 'pt-O', p: O, step: 1, label: 'O', labelOffset: { x: 14, y: -12 }, style: 'violet', radius: 4.5 },

        // Step 2: Opposite angle arcs
        { kind: 'angleArc', id: 'ang-0', vertex: v0.p, p1: v3.p, p2: v1.p, r: 30, step: 2, label: `${fmt(a0, 0)}°`, style: 'gold' },
        { kind: 'angleArc', id: 'ang-2', vertex: v2.p, p1: v1.p, p2: v3.p, r: 30, step: 2, label: `${fmt(a2, 0)}°`, style: 'gold' },
        { kind: 'angleArc', id: 'ang-1', vertex: v1.p, p1: v0.p, p2: v2.p, r: 28, step: 2, label: `${fmt(a1, 0)}°`, style: 'emerald' },
        { kind: 'angleArc', id: 'ang-3', vertex: v3.p, p1: v2.p, p2: v0.p, r: 28, step: 2, label: `${fmt(a3, 0)}°`, style: 'emerald' },

        ...raw.map((v) => ({
          kind: 'point' as const,
          id: `pt-${v.id}`,
          p: v.p,
          step: 0,
          label: v.id,
          labelOffset: out(v.p),
          style: 'crimson' as const,
          draggableId: v.id,
        })),
      ]

      return {
        elements,
        measurements: [
          { label: 'α + γ (arany pár)', value: `${fmt(a0, 1)}° + ${fmt(a2, 1)}° = 180,0°`, accent: 'gold' },
          { label: 'β + δ (smaragd pár)', value: `${fmt(a1, 1)}° + ${fmt(a3, 1)}° = 180,0°`, accent: 'emerald' },
        ],
      }
    },
    proofIntro:
      'A húrnégyszögek tétele a kerületi és középponti szögek tételének legelegánsabb következménye!',
    proofSteps: [
      {
        title: '1. Két kiegészítő körív = teljes kör (360°)',
        explanation:
          'A $B$ és $D$ pontok két ívre osztják a kört. A két ívhez tartozó középponti szögek együtt a teljes kört adják ki ($360^\\circ$).',
        math: '2\\alpha + 2\\gamma = 360^\\circ',
        relatedStep: 1,
      },
      {
        title: '2. Osztás 2-vel',
        explanation:
          'Mivel $\\alpha$ és $\\gamma$ a megfelelő középponti szögek fele, összegük pontosan $180^\\circ$:',
        math: '\\alpha + \\gamma = 180^\\circ \\quad \\text{és} \\quad \\beta + \\delta = 360^\\circ - 180^\\circ = 180^\\circ',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Minden négyzet, téglalap és húrtrapéz húrnégyszög, míg egy általános paralelogramma (amely nem téglalap) nem írható körbe! (Érintőnégyszögeknél pedig a szemközti oldalak összege egyenlő: $a + c = b + d$.)',
    funFacts: [
      {
        title: 'Ptolemaiosz tétele',
        body: 'Húrnégyszögekben az átlók szorzata egyenlő a szemközti oldalpárok szorzatainak összegével: e · f = a · c + b · d! Téglalapnál ez pontosan a Püthagorasz-tételt adja vissza!',
      },
    ],
    tryItPrompts: [
      'Húzd a 4 csúcsot úgy, hogy téglalapot kapj! Mennyi ekkor mind a 4 szög?',
      'Húzd össze 3 csúcsot a kör egyik oldalára — továbbra is pontosan 180,0° a szemközti szögek összege!',
    ],
    quiz: [
      {
        question: 'Egy húrnégyszög egyik belső szöge 73°. Mekkora a vele szemközti belső szöge?',
        options: ['73°', '107°', '146°', 'Nem meghatározható'],
        correctIndex: 1,
        explanation: 'Húrnégyszögben a szemközti szögek összege 180°, ezért 180° − 73° = 107°.',
      },
    ],
  },

  // =========================================================================
  // 9–11. ÉVFOLYAM: VEKTOROK A SÍKBAN — ÖSSZEADÁS ÉS SKALÁRIS SZORZAT
  // =========================================================================
  {
    id: 'vectors-2d',
    categoryId: 'grade-9-10',
    title: 'Vektorok a síkban — Összeadás és skaláris szorzat',
    shortTitle: 'Vektorok & skaláris szorzat',
    subtitle: 'Paralelogramma-szabály és a merőlegesség villámtesztje: a · b = aₓbₓ + aᵧbᵧ = 0!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd az a és b vektor végpontját a koordinátarendszerben! Nézd meg a paralelogramma-szabállyal létrejövő a + b összeget, és figyeld meg, mi történik a skaláris szorzattal, amikor a két vektor merőleges (90°)!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 460, y: 215 }, // (4, 1) from origin (300, 255) with 40px/unit
      B: { x: 340, y: 135 }, // (1, 3)
    },
    controlPoints: [
      {
        id: 'A',
        label: 'a',
        hint: 'Húzd az a vektor végpontját a rácspontokra!',
        constrain: (p) => {
          const ox = 300
          const oy = 255
          const c = clampPoint(p, 100, 620, 55, 375)
          return {
            x: ox + Math.round((c.x - ox) / 20) * 20,
            y: oy + Math.round((c.y - oy) / 20) * 20,
          }
        },
      },
      {
        id: 'B',
        label: 'b',
        hint: 'Húzd a b vektor végpontját — próbálj 90°-os szöget beállítani!',
        constrain: (p) => {
          const ox = 300
          const oy = 255
          const c = clampPoint(p, 100, 620, 55, 375)
          return {
            x: ox + Math.round((c.x - ox) / 20) * 20,
            y: oy + Math.round((c.y - oy) / 20) * 20,
          }
        },
      },
    ],
    steps: [
      {
        title: 'Két helyvektor a koordinátarendszerben: a(aₓ; aᵧ) és b(bₓ; bᵧ)',
        description:
          'Az origóból kiinduló $\\vec{a}$ és $\\vec{b}$ vektorokat a végpontjuk koordinátáival írjuk le. Hosszuk a Püthagorasz-tételből $|\\vec{a}| = \\sqrt{a_x^2 + a_y^2}$.',
        math: '\\vec{a}(a_x; a_y), \\qquad \\vec{b}(b_x; b_y)',
      },
      {
        title: 'Vektorok összeadása: a paralelogramma-szabály (a + b)',
        description:
          'Ha $\\vec{a}$ végpontjából elindítjuk $\\vec{b}$-t (vagy fordítva), egy paralelogramma átlójaként kapjuk a $\\vec{a} + \\vec{b}$ összegvektort — koordinátánként egyszerűen összeadva!',
        math: '\\vec{a} + \\vec{b} = (a_x + b_x;\\; a_y + b_y)',
      },
      {
        title: 'Skaláris szorzat és a merőlegesség feltétele (a · b = 0)',
        description:
          'Két vektor skaláris szorzata számot ad: $\\vec{a}\\cdot\\vec{b} = |\\vec{a}||\\vec{b}|\\cos\\varphi = a_xb_x + a_yb_y$. Két nemnulla vektor pontosan akkor **merőleges**, ha skaláris szorzatuk **0**!',
        math: '\\vec{a} \\perp \\vec{b} \\iff a_x b_x + a_y b_y = 0',
        tip: 'Állítsd a = (4; 2) és b = (−1; 2) vagy (−2; 4) helyzetbe: a skaláris szorzat pontosan 0,00, a szög 90,0° lesz!',
      },
    ],
    buildScene: (pts) => {
      const O: Vec2 = { x: 300, y: 255 }
      const unit = 40
      const A = pts.A
      const B = pts.B
      const Sum = add(O, add(sub(A, O), sub(B, O)))

      const ax = (A.x - O.x) / unit
      const ay = (O.y - A.y) / unit
      const bx = (B.x - O.x) / unit
      const by = (O.y - B.y) / unit
      const lenA = Math.hypot(ax, ay)
      const lenB = Math.hypot(bx, by)
      const dotAB = ax * bx + ay * by
      const ang = lenA > 1e-4 && lenB > 1e-4 ? angleBetweenDeg(O, A, B) : 0
      const isPerp = Math.abs(dotAB) < 0.05 && lenA > 0.2 && lenB > 0.2

      const fc = (n: number) => (Number.isInteger(n) ? String(n) : fmt(n, 1))

      const elements: SceneElement[] = [
        // Axes
        { kind: 'segment', id: 'ax-x', a: { x: 40, y: O.y }, b: { x: 660, y: O.y }, step: 0, style: 'muted', width: 1.5 },
        { kind: 'segment', id: 'ax-y', a: { x: O.x, y: 25 }, b: { x: O.x, y: 405 }, step: 0, style: 'muted', width: 1.5 },
        { kind: 'text', id: 'lbl-x', p: { x: 672, y: O.y }, text: 'x', step: 0, style: 'muted', size: 13, italic: true },
        { kind: 'text', id: 'lbl-y', p: { x: O.x + 12, y: 30 }, text: 'y', step: 0, style: 'muted', size: 13, italic: true },
        { kind: 'point', id: 'pt-O', p: O, step: 0, label: 'O', labelOffset: { x: -14, y: 15 }, style: 'muted', radius: 4 },

        // Step 1: Parallelogram & Sum vector a + b
        { kind: 'segment', id: 'par-1', a: A, b: Sum, step: 1, style: 'construction', width: 1.6 },
        { kind: 'segment', id: 'par-2', a: B, b: Sum, step: 1, style: 'construction', width: 1.6 },
        {
          kind: 'segment',
          id: 'vec-sum',
          a: O,
          b: Sum,
          step: 1,
          style: 'gold',
          width: 3.4,
          label: `a+b(${fc(ax + bx)}; ${fc(ay + by)})`,
          labelOffset: { x: 18, y: -16 },
        },
        { kind: 'point', id: 'pt-sum', p: Sum, step: 1, style: 'gold', radius: 5.5 },

        // Step 0: Vectors a and b
        { kind: 'segment', id: 'vec-a', a: O, b: A, step: 0, style: 'primary', width: 3.4 },
        { kind: 'segment', id: 'vec-b', a: O, b: B, step: 0, style: 'emerald', width: 3.4 },

        // Step 2: Angle between a and b (right angle if perp!)
        ...(isPerp
          ? [
              { kind: 'rightAngle' as const, id: 'ra-vec', vertex: O, p1: A, p2: B, size: 16, step: 2, style: 'crimson' as const },
            ]
          : [
              {
                kind: 'angleArc' as const,
                id: 'ang-vec',
                vertex: O,
                p1: A,
                p2: B,
                r: 36,
                step: 2,
                label: `${fmt(ang, 1)}°`,
                style: 'violet' as const,
              },
            ]),

        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: `a(${fc(ax)}; ${fc(ay)})`,
          labelOffset: { x: 24, y: 18 },
          style: 'primary',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: `b(${fc(bx)}; ${fc(by)})`,
          labelOffset: { x: -24, y: -18 },
          style: 'emerald',
          draggableId: 'B',
        },
      ]

      return {
        elements,
        measurements: [
          { label: '|a| hossz', value: fmt(lenA, 2), accent: 'blue' },
          { label: '|b| hossz', value: fmt(lenB, 2), accent: 'emerald' },
          {
            label: 'Skaláris szorzat (a · b)',
            value: fmt(dotAB, 2),
            accent: isPerp ? 'crimson' : 'violet',
            note: isPerp ? 'Merőleges!' : undefined,
          },
          { label: 'Közbezárt szög (φ)', value: `${fmt(ang, 1)}°`, accent: isPerp ? 'crimson' : 'gold' },
        ],
      }
    },
    proofIntro:
      'Miért egyenlő a koordinátás szorzat ($a_xb_x + a_yb_y$) a geometriai $|\\vec{a}||\\vec{b}|\\cos\\varphi$ képlettel? A koszinusztétel köti össze a kettőt!',
    proofSteps: [
      {
        title: '1. Koszinusztétel az OAB háromszögre',
        explanation:
          'Az $AB$ oldal pontosan a $\\vec{b} - \\vec{a}$ vektor hossza. A koszinusztétel szerint:',
        math: '|\\vec{b} - \\vec{a}|^2 = |\\vec{a}|^2 + |\\vec{b}|^2 - 2|\\vec{a}||\\vec{b}|\\cos\\varphi',
        relatedStep: 2,
      },
      {
        title: '2. Koordinátás kifejtés és egyszerűsítés',
        explanation:
          'Beírva a koordinátákat: $(b_x - a_x)^2 + (b_y - a_y)^2 = (a_x^2 + a_y^2) + (b_x^2 + b_y^2) - 2(a_xb_x + a_yb_y)$. A két oldal összehasonlításából azonnal:',
        math: '|\\vec{a}||\\vec{b}|\\cos\\varphi = a_x b_x + a_y b_y',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Mivel $\\cos 90^\\circ = 0$, a koordinátageometriában két vektor merőlegességét egyetlen szorzás-összeadással ellenőrizhetjük: $a_xb_x + a_yb_y = 0$!',
    funFacts: [
      {
        title: 'A 3D játékok világításának alapja',
        body: 'Minden videojátékban a fényerősséget a fény iránya és a felület normálvektorának skaláris szorzatával számolják ki másodpercenként milliószor!',
      },
    ],
    tryItPrompts: [
      'Húzd b-t úgy, hogy a · b pontosan 0,00 legyen! Figyeld meg a piros derékszögjelet!',
    ],
    quiz: [
      {
        question: 'Merőleges-e egymásra az a(3; 2) és a b(−4; 6) vektor?',
        options: [
          'Igen, mert 3·(−4) + 2·6 = −12 + 12 = 0',
          'Nem, mert az összegük nem 0',
          'Nem, mert más a hosszuk',
          'Csak akkor, ha párhuzamosak',
        ],
        correctIndex: 0,
        explanation: 'A skaláris szorzat a · b = 3·(−4) + 2·6 = 0, tehát a két vektor pontosan 90°-os szöget zár be!',
      },
    ],
  },
]
