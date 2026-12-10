import {
  add,
  angleBetweenDeg,
  angleOf,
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

function onCircle(p: Vec2, O: Vec2, R: number): Vec2 {
  const a = angleOf(O, p)
  return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
}

export const TRIGONOMETRY_LESSONS: Lesson[] = [
  // =========================================================================
  // 6.1 SZINUSZTÉTEL — A KÖRÉ ÍRT KÖR ÁTMÉRŐJÉVEL
  // =========================================================================
  {
    id: 'sine-rule',
    categoryId: 'trigonometry',
    title: 'Szinusztétel — A köré írt kör átmérője (2R)',
    shortTitle: 'Szinusztétel (2R)',
    subtitle: 'Miért egyenlő minden háromszögben az a / sin(α) hányados a köré írt kör 2R átmérőjével?',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd körbe a háromszög csúcsait a köré írt körön! Bármilyen háromszöget formálsz, mindhárom oldal és a szemközti szög szinuszának aránya pontosan 2R marad.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 215 },
      A: { x: 255, y: 80 },
      B: { x: 195, y: 270 },
      C: { x: 495, y: 295 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A csúcsot a köré írt körön!',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B csúcsot a körön!',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C csúcsot a körön!',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
    ],
    extraSlider: {
      label: 'Köré írt kör sugara (R)',
      min: 110,
      max: 175,
      step: 5,
      defaultValue: 165,
      formatValue: (v) => `R = ${fmt((v * 5) / 165, 2)}`,
    },
    steps: [
      {
        title: 'ABC háromszög és a köré írt kör (O, R)',
        description:
          'Veszünk egy tetszőleges $ABC$ háromszöget (oldalai $a = BC$, $b = AC$, $c = AB$, szögei $\\alpha, \\beta, \\gamma$) és a köré írt $R$ sugarú kört.',
        math: '\\frac{a}{\\sin\\alpha} = \\frac{b}{\\sin\\beta} = \\frac{c}{\\sin\\gamma} = 2R',
      },
      {
        title: 'A BD = 2R átmérő megrajzolása',
        description:
          'A bizonyításhoz húzzuk be a $B$ csúcsból az $O$ középponton átmenő $BD$ átmérőt! Hossza pontosan $2R$.',
        math: 'BD = 2R',
      },
      {
        title: 'A BCD derékszögű háromszög (Thalész-tétel)',
        description:
          'Összekötjük $D$-t $C$-vel! Mivel $BD$ a kör átmérője, Thalész tétele szerint $\\angle BCD = 90^\\circ$, tehát a $BCD$ háromszög derékszögű!',
        math: '\\angle BCD = 90^\\circ',
      },
      {
        title: 'Kerületi szögek egyenlősége → Szinusztétel!',
        description:
          'A $\\angle BDC$ és $\\angle BAC = \\alpha$ szögek ugyanahhoz a $BC$ ívhez tartozó kerületi szögek, ezért $\\sin(\\angle BDC) = \\sin\\alpha$ (még tompaszög esetén is, mert $\\sin(180^\\circ - \\alpha) = \\sin\\alpha$!). A $BCD$ derékszögű háromszögből azonnal:',
        math: '\\sin\\alpha = \\frac{BC}{BD} = \\frac{a}{2R} \\;\\Longrightarrow\\; \\frac{a}{\\sin\\alpha} = 2R',
      },
    ],
    buildScene: (pts, rVal) => {
      const O = pts.O
      const R = rVal || 165
      const A = onCircle(pts.A, O, R)
      const B = onCircle(pts.B, O, R)
      const C = onCircle(pts.C, O, R)
      const D = add(O, sub(O, B)) // Opposite point of B -> diameter BD = 2R

      const a = dist(B, C)
      const b = dist(A, C)
      const c = dist(A, B)
      const alpha = angleBetweenDeg(A, B, C)
      const beta = angleBetweenDeg(B, A, C)
      const gamma = angleBetweenDeg(C, A, B)

      const sinA = Math.sin((alpha * Math.PI) / 180)
      const sinB = Math.sin((beta * Math.PI) / 180)
      const sinC = Math.sin((gamma * Math.PI) / 180)

      const unitScale = 5 / 165
      const aU = a * unitScale
      const bU = b * unitScale
      const cU = c * unitScale
      const twoRU = 2 * R * unitScale

      const out = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 21)

      const elements: SceneElement[] = [
        // Step 0: Circle + Triangle ABC
        {
          kind: 'circle',
          id: 'sine-circ',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2,
        },
        {
          kind: 'polygon',
          id: 'tri-ABC',
          points: [A, B, C],
          step: 0,
          style: 'primary',
          width: 2.5,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'segment',
          id: 'seg-a',
          a: B,
          b: C,
          step: 0,
          style: 'gold',
          width: 3.6,
          label: `a = ${fmt(aU)}`,
          labelOffset: scale(perpCCW(norm(sub(C, B))), -20),
        },
        {
          kind: 'angleArc',
          id: 'ang-alpha',
          vertex: A,
          p1: B,
          p2: C,
          r: 32,
          step: 0,
          label: `α`,
          style: 'gold',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: -16, y: 16 },
          style: 'primary',
          radius: 4.5,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: out(A),
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: out(B),
          style: 'crimson',
          draggableId: 'B',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: out(C),
          style: 'crimson',
          draggableId: 'C',
        },

        // Step 1: Diameter BD = 2R
        {
          kind: 'segment',
          id: 'seg-BD',
          a: B,
          b: D,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 2.4,
          label: `2R = ${fmt(twoRU)}`,
          labelOffset: { x: 42, y: -22 },
        },
        {
          kind: 'point',
          id: 'pt-D',
          p: D,
          step: 1,
          label: 'D',
          labelOffset: out(D),
          style: 'violet',
          radius: 5.5,
        },

        // Step 2: Segment DC + right angle at C
        {
          kind: 'polygon',
          id: 'tri-BCD',
          points: [B, C, D],
          step: 2,
          style: 'emerald',
          width: 0,
          fill: 'rgba(5, 150, 105, 0.12)',
        },
        {
          kind: 'segment',
          id: 'seg-DC',
          a: D,
          b: C,
          step: 2,
          style: 'emerald',
          width: 2.4,
          dashed: true,
        },
        {
          kind: 'rightAngle',
          id: 'ra-BCD',
          vertex: C,
          p1: B,
          p2: D,
          size: 14,
          step: 2,
          style: 'crimson',
        },

        // Step 3: Inscribed angle at D
        {
          kind: 'angleArc',
          id: 'ang-D',
          vertex: D,
          p1: B,
          p2: C,
          r: 32,
          step: 3,
          label: `α'`,
          style: 'emerald',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'a / sin(α)', value: sinA > 0.01 ? fmt(aU / sinA, 3) : '—', accent: 'gold', note: '= 2R' },
          { label: 'b / sin(β)', value: sinB > 0.01 ? fmt(bU / sinB, 3) : '—', accent: 'blue', note: '= 2R' },
          { label: 'c / sin(γ)', value: sinC > 0.01 ? fmt(cU / sinC, 3) : '—', accent: 'emerald', note: '= 2R' },
          { label: 'Átmérő (2R)', value: fmt(twoRU, 3), accent: 'violet' },
          { label: 'α szög', value: `${fmt(alpha, 1)}°`, accent: 'default' },
        ],
      }
    },
    proofIntro:
      'A szinusztétel gyakran csak aránypárként jelenik meg a füzetekben, de a köré írt kör átmérője megmutatja a valódi geometriai jelentését!',
    proofSteps: [
      {
        title: '1. Derékszögű háromszög a körben',
        explanation:
          'A $BD$ átmérővel létrehozott $BCD$ háromszög Thalész tétele miatt derékszögű a $C$ csúcsnál ($\\angle BCD = 90^\\circ$).',
        math: '\\sin(\\angle BDC) = \\frac{\\text{szemközti befogó}}{\\text{átfogó}} = \\frac{BC}{BD} = \\frac{a}{2R}',
        relatedStep: 2,
      },
      {
        title: '2. A kerületi szögek egyenlősége',
        explanation:
          'Mivel $A$ és $D$ is a körvonalon fekszik, $\\angle BDC$ és $\\angle BAC = \\alpha$ ugyanahhoz a $BC$ húrhoz tartozó kerületi szögek: vagy egyenlők ($\\alpha’ = \\alpha$), vagy kiegészítő szögek ($\\alpha’ = 180^\\circ - \\alpha$). Mindkét esetben a szinuszuk megegyezik!',
        math: '\\sin\\alpha’ = \\sin\\alpha \\;\\Longrightarrow\\; \\frac{a}{\\sin\\alpha} = 2R',
        relatedStep: 3,
      },
      {
        title: '3. Ugyanez igaz a másik két oldalra is',
        explanation:
          'A gondolatmenetet a $b$ és $c$ oldalra megismételve ugyanazt a $2R$ értéket kapjuk mindhárom hányadosra:',
        math: '\\frac{a}{\\sin\\alpha} = \\frac{b}{\\sin\\beta} = \\frac{c}{\\sin\\gamma} = 2R',
        relatedStep: 0,
      },
    ],
    proofConclusion:
      'Egy háromszög oldalai úgy aránylanak egymáshoz, mint a velük szemközti szögek szinuszai, és a közös arányszám a köré írt kör $2R$ átmérője.',
    funFacts: [
      {
        title: 'Földmérés és csillagászat',
        body: 'Háromszögeléssel (trianguláció) a szinusztétel segítségével mértek meg elérhetetlen hegycsúcsokat, sőt a Hold távolságát is a Földtől!',
      },
    ],
    tryItPrompts: [
      'Húzd az A, B, C csúcsokat össze-vissza a körön — figyeld a mérési sávban, ahogy mindhárom hányados ugyanannyi marad, mint 2R!',
      'Állítsd át a kör R sugarát a csúszkával: pontosan hogyan változik meg mindhárom arány?',
    ],
    quiz: [
      {
        question: 'Egy háromszögben a = 10 cm, a vele szemközti szög α = 30°. Mekkora a köré írt kör R sugara?',
        options: ['5 cm', '10 cm', '15 cm', '20 cm'],
        correctIndex: 1,
        explanation: 'Mivel sin(30°) = 0,5, a szinusztételből 2R = a / sin(30°) = 10 / 0,5 = 20 cm, tehát R = 10 cm!',
      },
    ],
  },

  // =========================================================================
  // 6.2 KOSZINUSZTÉTEL — AZ ÁLTALÁNOSÍTOTT PÜTHAGORASZ-TÉTEL
  // =========================================================================
  {
    id: 'cosine-rule',
    categoryId: 'trigonometry',
    title: 'Koszinusztétel — Általánosított Püthagorasz-tétel',
    shortTitle: 'Koszinusztétel',
    subtitle: 'Mi történik c² = a² + b²-tel, ha a szög nem pontosan 90°? Húzd az A csúcsot hegyesből tompaszögbe!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'A koszinusztétel minden háromszögben működik: hegyesszögnél levon, tompaszögnél hozzáad egy −2ab·cos(γ) korrekciós tagot — 90°-nál pedig pontosan visszakapjuk Püthagorasz tételét!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      C: { x: 255, y: 325 },
      B: { x: 545, y: 325 },
      A: { x: 375, y: 120 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A csúcsot balra-jobbra, hogy a γ szög hegyes, 90°-os vagy tompa legyen!',
        constrain: (p) => clampPoint(p, 75, 620, 60, 275),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot az a oldal hosszának változtatásához!',
        constrain: (p, pts) => ({
          x: Math.max(pts.C.x + 120, Math.min(640, p.x)),
          y: pts.C.y,
        }),
      },
    ],
    steps: [
      {
        title: 'Tetszőleges ABC háromszög (a, b és a közbezárt γ szög)',
        description:
          'Adott az $a = CB$ és $b = CA$ oldal, valamint a közbezárt $\\gamma$ szög. Kiszámítjuk a szemközti $c = AB$ oldal négyzetét!',
        math: 'c^2 = a^2 + b^2 - 2ab\\cos\\gamma',
        tip: 'Húzd az A pontot vízszintesen pontosan C fölé (γ = 90°): a korrekciós tag 0 lesz!',
      },
      {
        title: 'A magasság (h) és a vetület (p = b · cos γ)',
        description:
          'Az $A$ csúcsból merőlegest bocsátunk a $CB$ egyenesre ($H$ talppont). Az $ACH$ derékszögű háromszögből a magasság $h = b\\sin\\gamma$, az alapra eső vetület pedig $p = b\\cos\\gamma$ (tompaszögnél negatív előjellel, kifelé esik!).',
        math: 'h = b\\sin\\gamma, \\qquad p = b\\cos\\gamma',
      },
      {
        title: 'Püthagorasz-tétel az ABH derékszögű háromszögben',
        description:
          'A jobb oldali $ABH$ derékszögű háromszög befogói $h$ és $(a - p)$, átfogója pedig $c$. Felírva rá a Püthagorasz-tételt:',
        math: 'c^2 = (b\\sin\\gamma)^2 + (a - b\\cos\\gamma)^2',
      },
      {
        title: 'Kibontás és a sin²γ + cos²γ = 1 azonosság',
        description:
          'A zárójelet kibontva a $b^2(\\sin^2\\gamma + \\cos^2\\gamma)$ tag pontosan $b^2$-re egyszerűsödik, és megmarad a $-2ab\\cos\\gamma$ korrekciós tag!',
        math: 'c^2 = a^2 + b^2 - 2ab\\cos\\gamma',
      },
    ],
    buildScene: (pts) => {
      const C = pts.C
      const B = { x: Math.max(pts.C.x + 120, pts.B.x), y: pts.C.y }
      const A = pts.A
      const H = projectPointToLine(A, C, B)

      const a = dist(C, B)
      const b = dist(C, A)
      const c = dist(A, B)
      const gamma = angleBetweenDeg(C, B, A)
      const cosG = Math.cos((gamma * Math.PI) / 180)

      const unitScale = 10 / 290
      const aU = a * unitScale
      const bU = b * unitScale
      const cU = c * unitScale
      const corrU = -2 * aU * bU * cosG
      const sumSqU = aU * aU + bU * bU
      const cSqU = cU * cU

      const isObtuse = gamma > 90.5
      const isRight = Math.abs(gamma - 90) <= 0.8

      const elements: SceneElement[] = [
        // Step 0: Triangle ABC + gamma angle
        {
          kind: 'polygon',
          id: 'tri-cos',
          points: [A, B, C],
          step: 0,
          style: 'primary',
          width: 2.5,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'segment',
          id: 'seg-a',
          a: C,
          b: B,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `a = ${fmt(aU)}`,
          labelOffset: { x: 42, y: 34 },
        },
        {
          kind: 'segment',
          id: 'seg-b',
          a: C,
          b: A,
          step: 0,
          style: 'emerald',
          width: 2.8,
          label: `b = ${fmt(bU)}`,
          labelOffset: scale(perpCCW(norm(sub(A, C))), 28),
        },
        {
          kind: 'segment',
          id: 'seg-c',
          a: A,
          b: B,
          step: 0,
          style: 'gold',
          width: 3.4,
          label: `c = ${fmt(cU)}`,
          labelOffset: scale(perpCCW(norm(sub(B, A))), 24),
        },
        {
          kind: 'angleArc',
          id: 'ang-gamma',
          vertex: C,
          p1: B,
          p2: A,
          r: 34,
          step: 0,
          label: `${fmt(gamma, 1)}°`,
          style: isRight ? 'crimson' : isObtuse ? 'violet' : 'emerald',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: { x: -16, y: 18 },
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 16, y: 18 },
          style: 'crimson',
          draggableId: 'B',
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: 0, y: -20 },
          style: 'crimson',
          draggableId: 'A',
        },

        // Step 1: Altitude AH and projection CH (plus dashed extension if obtuse)
        ...(isObtuse
          ? [
              {
                kind: 'segment' as const,
                id: 'seg-ext-HC',
                a: H,
                b: C,
                step: 1,
                style: 'violet' as const,
                dashed: true,
                width: 2.2,
                label: `|p|`,
                labelOffset: { x: 0, y: 18 },
              },
            ]
          : [
              {
                kind: 'segment' as const,
                id: 'seg-proj-CH',
                a: C,
                b: H,
                step: 1,
                style: 'violet' as const,
                width: 3.2,
                label: `p = b·cosγ`,
                labelOffset: { x: 8, y: 22 },
              },
            ]),
        {
          kind: 'segment',
          id: 'seg-h',
          a: A,
          b: H,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 2.3,
          label: `h = b·sinγ`,
          labelOffset: { x: 48, y: -4 },
        },
        {
          kind: 'rightAngle',
          id: 'ra-H',
          vertex: H,
          p1: B,
          p2: A,
          size: 13,
          step: 1,
          style: 'crimson',
        },
        {
          kind: 'point',
          id: 'pt-H',
          p: H,
          step: 1,
          label: 'H',
          labelOffset: { x: 14, y: 18 },
          style: 'violet',
          radius: 4.8,
        },

        // Step 2: Highlight right triangle ABH
        {
          kind: 'polygon',
          id: 'tri-ABH',
          points: [A, B, H],
          step: 2,
          style: 'gold',
          width: 0,
          fill: 'rgba(217, 119, 6, 0.12)',
        },
      ]

      return {
        elements,
        measurements: [
          {
            label: 'γ szög',
            value: `${fmt(gamma, 1)}°`,
            accent: isRight ? 'crimson' : isObtuse ? 'violet' : 'emerald',
            note: isRight ? 'Derékszög!' : isObtuse ? 'Tompa' : 'Hegyes',
          },
          { label: 'a² + b²', value: fmt(sumSqU), accent: 'blue' },
          {
            label: '−2ab·cos(γ)',
            value: `${corrU >= 0 ? '+' : ''}${fmt(corrU)}`,
            accent: isRight ? 'crimson' : 'violet',
          },
          { label: 'c² = a²+b²−2ab·cosγ', value: fmt(cSqU), accent: 'gold' },
        ],
      }
    },
    proofIntro:
      'A koszinusztétel valójában nem más, mint a Püthagorasz-tétel ügyes alkalmazása a magasságvonallal levágott derékszögű háromszögre!',
    proofSteps: [
      {
        title: '1. Magasság és vetület felírása',
        explanation:
          'Az $ACH$ derékszögű háromszögben a $b$ átfogó segítségével kifejezzük a magasságot és a $CH$ vetületet:',
        math: 'h = b\\sin\\gamma, \\qquad p = b\\cos\\gamma',
        relatedStep: 1,
      },
      {
        title: '2. Püthagorasz-tétel az ABH háromszögre',
        explanation:
          'A $HB$ befogó hossza $a - p = a - b\\cos\\gamma$ (ez tompaszög esetén is igaz, mert akkor $\\cos\\gamma < 0$, így $a - b\\cos\\gamma = a + |p|$!). Püthagorasz tétele:',
        math: 'c^2 = h^2 + (a - p)^2 = (b\\sin\\gamma)^2 + (a - b\\cos\\gamma)^2',
        relatedStep: 2,
      },
      {
        title: '3. Algebrai egyszerűsítés',
        explanation:
          'Kibontjuk a négyzetet, és felhasználjuk, hogy minden szögre $\\sin^2\\gamma + \\cos^2\\gamma = 1$:',
        math: 'c^2 = b^2\\sin^2\\gamma + a^2 - 2ab\\cos\\gamma + b^2\\cos^2\\gamma = a^2 + b^2 - 2ab\\cos\\gamma',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Ha $\\gamma = 90^\\circ$, akkor $\\cos 90^\\circ = 0$, így a korrekciós tag eltűnik, és pontosan a Püthagorasz-tételt ($c^2 = a^2 + b^2$) kapjuk vissza!',
    funFacts: [
      {
        title: 'Eukleidész már trigonometria nélkül ismerte!',
        body: 'Az „Elemek” II. könyvében Eukleidész két külön tételben (hegyesszögű és tompaszögű esetre) már geometriaiként megfogalmazta a koszinusztételt, jóval a koszinusz függvény megjelenése előtt.',
      },
    ],
    tryItPrompts: [
      'Húzd az A pontot pontosan C fölé (γ ≈ 90°), majd balra (tompaszög) és jobbra (hegyesszög)! Figyeld meg a −2ab·cos(γ) tag előjelének változását!',
    ],
    quiz: [
      {
        question: 'Ha egy háromszögben γ > 90° (tompaszög), mi igaz a c² és az a² + b² viszonyára?',
        options: [
          'c² < a² + b²',
          'c² = a² + b²',
          'c² > a² + b²',
          'Nem dönthető el',
        ],
        correctIndex: 2,
        explanation: 'Tompaszögnél cos(γ) < 0, ezért −2ab·cos(γ) > 0, tehát c² nagyobb, mint a² + b²!',
      },
    ],
  },
]
