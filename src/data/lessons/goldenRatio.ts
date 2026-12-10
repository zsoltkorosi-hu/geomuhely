import {
  add,
  angleOf,
  clampPoint,
  dist,
  fmt,
  lerp,
  mid,
  norm,
  perpCCW,
  rotate,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

function shortSweep(a1: number, a2: number): boolean {
  let diff = a2 - a1
  while (diff > Math.PI) diff -= Math.PI * 2
  while (diff < -Math.PI) diff += Math.PI * 2
  return diff < 0
}

function minDistConstrain(
  moving: Vec2,
  anchor: Vec2,
  minD: number,
  bounds: [number, number, number, number]
): Vec2 {
  const clamped = clampPoint(moving, bounds[0], bounds[1], bounds[2], bounds[3])
  const d = dist(clamped, anchor)
  if (d < minD) {
    const dir = d < 1e-4 ? { x: 1, y: 0 } : norm(sub(clamped, anchor))
    return clampPoint(add(anchor, scale(dir, minD)), bounds[0], bounds[1], bounds[2], bounds[3])
  }
  return clamped
}

export const GOLDEN_RATIO_LESSONS: Lesson[] = [
  // =========================================================================
  // 1.1 KLASSZIKUS BELSŐ OSZTÁS DERÉKSZÖGŰ HÁROMSZÖGGEL
  // =========================================================================
  {
    id: 'golden-inner',
    categoryId: 'golden-ratio',
    title: 'Aranymetszés — Klasszikus belső osztás',
    shortTitle: '1. Klasszikus belső osztás',
    subtitle: 'Adott szakasz belső aranymetszése derékszögű háromszög és két körív segítségével',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'A legismertebb iskolai szerkesztés: egy adott AB szakasz végpontjában feleakkora merőlegest állítunk, majd két körzőnyílással áthozzuk az aranymetszés P pontját.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 135, y: 318 },
      B: { x: 545, y: 318 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd el az A végpontot a szakasz hosszának vagy dőlésének megváltoztatásához',
        constrain: (p, pts) => minDistConstrain(p, pts.B, 110, [65, 635, 165, 385]),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd el a B végpontot — az arány mindig φ ≈ 1,618 marad!',
        constrain: (p, pts) => minDistConstrain(p, pts.A, 110, [65, 635, 165, 385]),
      },
    ],
    steps: [
      {
        title: 'Adott az AB szakasz',
        description:
          'Kiindulunk egy tetszőleges $AB$ szakaszból (hossza legyen $a$). Célunk, hogy találjunk rajta egy $P$ belső pontot, amelyre a teljes szakasz úgy aránylik a nagyobb részhez, mint a nagyobb a kisebbhez.',
        math: '\\frac{AB}{AP} = \\frac{AP}{PB} = \\varphi',
        tip: 'Mozgasd bátran az A és B piros pontokat! A szerkesztés minden lépése valós időben alkalmazkodik.',
      },
      {
        title: 'Felezőpont és feleakkora merőleges',
        description:
          'Megfelezzük az $AB$ szakaszt ($M$ pont), majd a $B$ végpontban merőlegest állítunk az $AB$-re. Körzővel rámérjük a $BM = \\frac{a}{2}$ távolságot, így kapjuk a $C$ pontot.',
        math: 'BC \\perp AB, \\quad BC = \\frac{a}{2}',
      },
      {
        title: 'Az AC átfogó megrajzolása',
        description:
          'Összekötjük az $A$ és $C$ pontokat. Ezzel létrejön az $ABC$ derékszögű háromszög, amelynek befogói $a$ és $\\frac{a}{2}$.',
        math: 'AC = \\sqrt{a^2 + \\left(\\frac{a}{2}\\right)^2} = \\frac{\\sqrt{5}}{2}a',
      },
      {
        title: 'A rövidebb befogó levágása az átfogóról',
        description:
          'Körzőnket a $C$ csúcsba szúrjuk, és $CB = \\frac{a}{2}$ sugárral körívet húzunk, amely az $AC$ átfogót a $D$ pontban metszi. Így $AD = AC - CD$.',
        math: 'CD = \\frac{a}{2} \\;\\Longrightarrow\\; AD = \\frac{\\sqrt{5}-1}{2}a',
      },
      {
        title: 'Az aranymetszés P pontjának kimérése',
        description:
          'Végül az $A$ pontból $AD$ sugárral körívet húzunk az $AB$ szakaszra. A metszéspont a keresett $P$ pont! Az $AP$ (arany) és $PB$ (smaragd) szakaszok pontosan aranymetszésben állnak.',
        math: 'AP = AD = \\frac{\\sqrt{5}-1}{2}a \\approx 0{,}618a, \\quad \\frac{AB}{AP} = \\frac{AP}{PB} = \\varphi',
      },
    ],
    buildScene: (pts) => {
      const A = pts.A
      const B = pts.B
      const d = dist(A, B)
      const u = norm(sub(B, A))
      const n = perpCCW(u) // Upward normal
      const M = mid(A, B)
      const C = add(B, scale(n, d / 2))
      const wCA = norm(sub(A, C))
      const D = add(C, scale(wCA, d / 2))
      const apLen = dist(A, D)
      const P = add(A, scale(u, apLen))
      const pbLen = dist(P, B)

      const unitScale = 10 / 410 // Friendly ruler units (~10 cm for default)
      const abU = d * unitScale
      const apU = apLen * unitScale
      const pbU = pbLen * unitScale

      const elements: SceneElement[] = [
        // Step 0: Base segment AB
        {
          kind: 'segment',
          id: 'seg-AB',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `a = ${fmt(abU)}`,
          labelOffset: scale(n, -42),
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

        // Step 1: Midpoint M, arc transferring BM to BC, perpendicular BC
        {
          kind: 'point',
          id: 'pt-M',
          p: M,
          step: 1,
          label: 'M',
          labelOffset: scale(n, -18),
          style: 'muted',
          radius: 4,
        },
        {
          kind: 'arc',
          id: 'arc-B-MC',
          center: B,
          r: d / 2,
          startAngle: angleOf(B, M),
          endAngle: angleOf(B, C),
          ccw: shortSweep(angleOf(B, M), angleOf(B, C)),
          step: 1,
          style: 'construction',
        },
        {
          kind: 'rightAngle',
          id: 'ra-B',
          vertex: B,
          p1: A,
          p2: C,
          size: 14,
          step: 1,
          style: 'crimson',
        },
        {
          kind: 'segment',
          id: 'seg-BC',
          a: B,
          b: C,
          step: 1,
          style: 'primary',
          width: 2.4,
          label: 'a/2',
          labelOffset: scale(u, 24),
          ticks: 1,
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 1,
          label: 'C',
          labelOffset: add(scale(n, 14), scale(u, 14)),
          style: 'primary',
        },

        // Step 2: Hypotenuse AC and subtle triangle shading
        {
          kind: 'polygon',
          id: 'tri-ABC',
          points: [A, B, C],
          step: 2,
          style: 'primary',
          width: 0,
          fill: 'rgba(37, 99, 235, 0.06)',
        },
        {
          kind: 'segment',
          id: 'seg-AC',
          a: A,
          b: C,
          step: 2,
          style: 'violet',
          width: 2.4,
          label: '√5/2 · a',
          labelOffset: add(
            scale(perpCCW(norm(sub(C, A))), 24),
            scale(norm(sub(A, C)), 65)
          ),
        },

        // Step 3: Compass arc from C with radius CB -> point D
        {
          kind: 'arc',
          id: 'arc-C-BD',
          center: C,
          r: d / 2,
          startAngle: angleOf(C, B),
          endAngle: angleOf(C, D),
          ccw: shortSweep(angleOf(C, B), angleOf(C, D)),
          step: 3,
          style: 'construction',
          width: 2,
        },
        {
          kind: 'segment',
          id: 'seg-CD',
          a: C,
          b: D,
          step: 3,
          style: 'violet',
          width: 2.4,
          ticks: 1,
        },
        {
          kind: 'point',
          id: 'pt-D',
          p: D,
          step: 3,
          label: 'D',
          labelOffset: scale(perpCCW(norm(sub(C, A))), 18),
          style: 'violet',
        },

        // Step 4: Compass arc from A with radius AD -> point P!
        {
          kind: 'arc',
          id: 'arc-A-DP',
          center: A,
          r: apLen,
          startAngle: angleOf(A, D),
          endAngle: angleOf(A, P),
          ccw: shortSweep(angleOf(A, D), angleOf(A, P)),
          step: 4,
          style: 'gold',
          dashed: true,
          width: 2.1,
        },
        {
          kind: 'segment',
          id: 'seg-AP-gold',
          a: A,
          b: P,
          step: 4,
          style: 'gold',
          width: 5,
          label: `AP = ${fmt(apU)}`,
          labelOffset: scale(n, 20),
        },
        {
          kind: 'segment',
          id: 'seg-PB-emerald',
          a: P,
          b: B,
          step: 4,
          style: 'emerald',
          width: 5,
          label: `PB = ${fmt(pbU)}`,
          labelOffset: scale(n, 20),
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 4,
          label: 'P',
          labelOffset: scale(n, -20),
          style: 'gold',
          radius: 6.5,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Teljes szakasz (AB)', value: fmt(abU), accent: 'blue' },
          { label: 'Nagyobb rész (AP)', value: fmt(apU), accent: 'gold' },
          { label: 'Kisebb rész (PB)', value: fmt(pbU), accent: 'emerald' },
          {
            label: 'AB / AP arány',
            value: fmt(d / apLen, 4),
            accent: 'gold',
            note: '= φ',
          },
          {
            label: 'AP / PB arány',
            value: fmt(apLen / pbLen, 4),
            accent: 'emerald',
            note: '= φ',
          },
        ],
      }
    },
    proofIntro:
      'Miért biztos, hogy a megszerkesztett $P$ pont pontosan az aranymetszés pontja, bármilyen hosszú is az $AB$ szakasz? A válaszhoz elég a Püthagorasz-tétel és néhány egyszerű algebrai átalakítás!',
    proofSteps: [
      {
        title: '1. Az átfogó hossza a Püthagorasz-tételből',
        explanation:
          'Legyen a kiinduló szakasz hossza $AB = a$. Mivel $BC \\perp AB$ és $BC = \\frac{a}{2}$, az $ABC$ derékszögű háromszögben:',
        math: 'AC = \\sqrt{a^2 + \\left(\\frac{a}{2}\\right)^2} = \\sqrt{\\frac{5}{4}a^2} = \\frac{\\sqrt{5}}{2}a',
        relatedStep: 2,
      },
      {
        title: '2. Az AP és PB részek kifejezése',
        explanation:
          'A $C$ középpontú körív miatt $CD = CB = \\frac{a}{2}$, az $A$ középpontú körív miatt pedig $AP = AD = AC - CD$. Ebből adódik a két rész hossza:',
        math: 'AP = \\frac{\\sqrt{5}}{2}a - \\frac{1}{2}a = \\frac{\\sqrt{5}-1}{2}a, \\qquad PB = a - AP = \\frac{3-\\sqrt{5}}{2}a',
        relatedStep: 4,
      },
      {
        title: '3. Az arányok ellenőrzése (gyöktelenítés)',
        explanation:
          'Számítsuk ki az egész és a nagyobb rész arányát, majd szorozzuk meg a számlálót és a nevezőt $(\\sqrt{5}+1)$-gyel:',
        math: '\\frac{AB}{AP} = \\frac{a}{\\frac{\\sqrt{5}-1}{2}a} = \\frac{2}{\\sqrt{5}-1} = \\frac{2(\\sqrt{5}+1)}{5-1} = \\frac{1+\\sqrt{5}}{2} = \\varphi \\approx 1{,}6180',
        relatedStep: 4,
      },
      {
        title: '4. A nagyobb és kisebb rész aránya is ugyanaz!',
        explanation:
          'Hasonlóan egyszerűsítve láthatjuk, hogy $AP$ és $PB$ aránya pontosan megegyezik $\\varphi$-vel:',
        math: '\\frac{AP}{PB} = \\frac{\\sqrt{5}-1}{3-\\sqrt{5}} = \\frac{(\\sqrt{5}-1)(3+\\sqrt{5})}{9-5} = \\frac{2+2\\sqrt{5}}{4} = \\frac{1+\\sqrt{5}}{2} = \\varphi',
        relatedStep: 4,
      },
    ],
    proofConclusion:
      'Mivel $\\frac{AB}{AP} = \\frac{AP}{PB} = \\frac{1+\\sqrt{5}}{2} = \\varphi$, és az $a$ hossz teljesen kiesett a számításból, a szerkesztés minden szakaszra egzakt aranymetszést ad.',
    funFacts: [
      {
        title: 'Eukleidész már 2300 éve ismerte',
        body: 'Eukleidész az „Elemek” című művében „szélső és középső arányú osztásnak” nevezte ezt a szerkesztést, és a szabályos ötszög megszerkesztéséhez használta.',
      },
      {
        title: 'A φ varázslatos reciproka',
        body: 'Az aranymetszés az egyetlen pozitív szám, amelyre igaz, hogy ha kivonunk belőle 1-et, pontosan a reciprokát kapjuk: φ − 1 = 1/φ ≈ 0,61803.',
      },
    ],
    tryItPrompts: [
      'Húzd el a B pontot úgy, hogy a szakasz hossza pontosan 10,00 legyen! Milyen számok jelennek meg AP és PB helyén?',
      'Forgasd el az AB szakaszt ferdére az A pont mozgatásával: változik-e a két arány?',
    ],
    quiz: [
      {
        question: 'Ha az AB szakasz hossza 10 cm, körülbelül mekkora az aranymetszéssel kapott nagyobb rész (AP)?',
        options: ['5,00 cm', '6,18 cm', '6,67 cm', '7,07 cm'],
        correctIndex: 1,
        explanation:
          'Mivel AP = (√5 − 1)/2 · a ≈ 0,618 · a, a 10 cm-es szakasz nagyobb része kb. 6,18 cm, a kisebb pedig 3,82 cm.',
      },
      {
        question: 'Mekkora a derékszögű háromszög AC átfogója a szerkesztésben, ha AB = a?',
        math: 'BC = \\frac{a}{2}',
        options: ['a · √2', 'a · √3 / 2', 'a · √5 / 2', '1,5 · a'],
        correctIndex: 2,
        explanation:
          'Püthagorasz tétele szerint AC = √(a² + (a/2)²) = √(5a²/4) = (√5 / 2) · a.',
      },
    ],
  },

  // =========================================================================
  // 1.2 NÉGYZETBŐL ARANYTÉGLALAP ÉS ARANY SPIRÁL
  // =========================================================================
  {
    id: 'golden-rectangle',
    categoryId: 'golden-ratio',
    title: 'Aranymetszés — Négyzetből aranytéglalap',
    shortTitle: '2. Négyzetből aranytéglalap',
    subtitle: 'Külső kiterjesztés egy négyzet felezőpontjából, beépített arany spirállal',
    difficulty: 'Alap',
    durationMin: 7,
    summary:
      'A leglátványosabb módszer: egy négyzetet egyetlen körívvel aranytéglalappá bővítünk, majd megnézzük, hogyan bújik meg benne az önmagát ismétlő arany spirál.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 145, y: 342 },
      B: { x: 375, y: 342 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A pontot a négyzet bal alsó sarkának áthelyezéséhez',
        constrain: (p, pts) => {
          const c = clampPoint(p, 70, 290, 230, 380)
          return { x: Math.min(c.x, pts.B.x - 95), y: c.y }
        },
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot a négyzet méretének növeléséhez vagy csökkentéséhez',
        constrain: (p, pts) => {
          const maxSide = Math.min((655 - pts.A.x) / 1.618, pts.A.y - 50)
          const minSide = 95
          const clampedX = Math.max(pts.A.x + minSide, Math.min(pts.A.x + maxSide, p.x))
          return { x: clampedX, y: pts.A.y }
        },
      },
    ],
    extraSlider: {
      label: 'Arany spirál íveinek száma',
      min: 0,
      max: 6,
      step: 1,
      defaultValue: 0,
      formatValue: (v) => (v === 0 ? 'Kikapcsolva' : `${v} negyedkör`),
    },
    steps: [
      {
        title: 'Induló négyzet (ABCD)',
        description:
          'Rajzolunk egy tetszőleges $a$ oldalú $ABCD$ négyzetet. Ezt fogjuk jobbra kibővíteni úgy, hogy a létrejövő téglalap oldalainak aránya pontosan $\\varphi$ legyen.',
        math: 'AB = BC = CD = DA = a',
      },
      {
        title: 'Az alsó oldal M felezőpontja',
        description:
          'Kijelöljük az $AB$ alap $M$ felezőpontját. Ekkor $AM = MB = \\frac{a}{2}$.',
        math: 'MB = \\frac{a}{2}',
      },
      {
        title: 'Az MC átló megrajzolása',
        description:
          'Összekötjük az $M$ felezőpontot a szemközti $C$ csúccsal. Az $MBC$ háromszög derékszögű, befogói $\\frac{a}{2}$ és $a$.',
        math: 'MC = \\sqrt{\\left(\\frac{a}{2}\\right)^2 + a^2} = \\frac{\\sqrt{5}}{2}a',
      },
      {
        title: 'A négyzet kiterjesztése körívvel',
        description:
          'Az $M$ pontból $MC$ sugárral körívet húzunk lefelé az $AB$ egyenes meghosszabbításáig. A metszéspont legyen $E$! Mivel $ME = MC$, a teljes $AE$ hossz épp $\\varphi \\cdot a$.',
        math: 'AE = AM + ME = \\frac{a}{2} + \\frac{\\sqrt{5}}{2}a = \\frac{1+\\sqrt{5}}{2}a = \\varphi \\cdot a',
      },
      {
        title: 'Az AEFD aranytéglalap (és az önhasonló maradék)',
        description:
          'Az $E$ pontból merőlegest állítva lezárjuk az $AEFD$ aranytéglalapot. Csodás tulajdonság: a hozzátoldott kisebb $BEFC$ téglalap maga is aranytéglalap! Húzd el alul az „Arany spirál” csúszkát!',
        math: '\\frac{AE}{AD} = \\frac{BC}{BE} = \\varphi \\approx 1{,}6180',
        tip: 'Próbáld ki a lenti csúszkát 6-ra állítva, hogy lásd a végtelenül ismétlődő aranytéglalapokat és a spirált!',
      },
    ],
    buildScene: (pts, spiralCount) => {
      const A = pts.A
      const B = { x: pts.B.x, y: pts.A.y }
      const s = Math.max(80, B.x - A.x)
      const C: Vec2 = { x: B.x, y: B.y - s }
      const D: Vec2 = { x: A.x, y: A.y - s }
      const M = mid(A, B)
      const r = dist(M, C)
      const E: Vec2 = { x: M.x + r, y: A.y }
      const F: Vec2 = { x: E.x, y: C.y }

      const unitScale = 10 / 230
      const aU = s * unitScale
      const aeU = (E.x - A.x) * unitScale
      const beU = (E.x - B.x) * unitScale

      const elements: SceneElement[] = [
        // Step 0: Square ABCD
        {
          kind: 'polygon',
          id: 'sq-ABCD',
          points: [A, B, C, D],
          step: 0,
          style: 'primary',
          width: 2.5,
          fill: 'rgba(37, 99, 235, 0.08)',
          label: 'a × a',
          labelPos: { x: D.x + s * 0.28, y: D.y + s * 0.34 },
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: -15, y: 16 },
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 0, y: 20 },
          style: 'crimson',
          draggableId: 'B',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: { x: -14, y: -15 },
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-D',
          p: D,
          step: 0,
          label: 'D',
          labelOffset: { x: -15, y: -15 },
          style: 'primary',
        },

        // Step 1: Midpoint M
        {
          kind: 'point',
          id: 'pt-M',
          p: M,
          step: 1,
          label: 'M',
          labelOffset: { x: 0, y: 19 },
          style: 'violet',
          radius: 5.5,
        },
        {
          kind: 'segment',
          id: 'seg-AM-tick',
          a: A,
          b: M,
          step: 1,
          style: 'primary',
          width: 2.6,
          ticks: 1,
          label: 'a/2',
          labelOffset: { x: 0, y: -14 },
        },
        {
          kind: 'segment',
          id: 'seg-MB-tick',
          a: M,
          b: B,
          step: 1,
          style: 'primary',
          width: 2.6,
          ticks: 1,
          label: 'a/2',
          labelOffset: { x: 0, y: -14 },
        },

        // Step 2: Diagonal MC
        {
          kind: 'rightAngle',
          id: 'ra-MBC',
          vertex: B,
          p1: M,
          p2: C,
          size: 13,
          step: 2,
          style: 'crimson',
        },
        {
          kind: 'segment',
          id: 'seg-MC',
          a: M,
          b: C,
          step: 2,
          style: 'violet',
          width: 2.4,
          label: '√5/2 · a',
          labelOffset: { x: 42, y: 14 },
        },

        // Step 3: Arc from M with radius MC to E + extension of AB
        {
          kind: 'segment',
          id: 'seg-BE-ext',
          a: B,
          b: E,
          step: 3,
          style: 'emerald',
          width: 3,
          label: fmt(beU),
          labelOffset: { x: 0, y: 20 },
        },
        {
          kind: 'arc',
          id: 'arc-M-CE',
          center: M,
          r,
          startAngle: angleOf(M, C),
          endAngle: 0,
          ccw: false,
          step: 3,
          style: 'construction',
          width: 2,
        },
        {
          kind: 'point',
          id: 'pt-E',
          p: E,
          step: 3,
          label: 'E',
          labelOffset: { x: 16, y: 16 },
          style: 'gold',
          radius: 6,
        },

        // Step 4: Completed Golden Rectangle AEFD
        {
          kind: 'polygon',
          id: 'rect-BEFC',
          points: [B, E, F, C],
          step: 4,
          style: 'gold',
          width: 2.5,
          fill: 'rgba(217, 119, 6, 0.12)',
        },
        {
          kind: 'segment',
          id: 'seg-DF-top',
          a: D,
          b: F,
          step: 4,
          style: 'gold',
          width: 3.2,
          label: `φ · a = ${fmt(aeU)}`,
          labelOffset: { x: 26, y: -24 },
        },
        {
          kind: 'segment',
          id: 'seg-EF-right',
          a: E,
          b: F,
          step: 4,
          style: 'gold',
          width: 3.2,
        },
        {
          kind: 'point',
          id: 'pt-F',
          p: F,
          step: 4,
          label: 'F',
          labelOffset: { x: 16, y: -15 },
          style: 'gold',
          radius: 5.5,
        },
      ]

      // Optional nested golden spiral (inside AEFD, step 4)
      if (spiralCount > 0) {
        // Recursive golden squares inside [x0, y0, w, h]
        // Iteration 0: left square (A,B,C,D), center at B (bottom-right), arc from A (pi) to C (-pi/2) clockwise? Wait:
        // Screen coords: A = (x0, y0+s), B = (x0+s, y0+s), C = (x0+s, y0), D = (x0, y0).
        // Arc from A to C around center B: startAngle = pi, endAngle = 1.5*pi (-pi/2), ccw = false (goes clockwise through top-left D!)
        let rx = D.x
        let ry = D.y
        let rw = E.x - A.x
        let rh = s
        // Directions cycle: 0=left square, 1=top square, 2=right square, 3=bottom square
        for (let i = 0; i < spiralCount; i++) {
          const dir = i % 4
          let cx = 0
          let cy = 0
          let sqR = 0
          let startA = 0
          let endA = 0

          if (dir === 0) {
            // Left square of side rh
            sqR = rh
            cx = rx + sqR
            cy = ry + sqR
            startA = Math.PI
            endA = 1.5 * Math.PI
            rx += sqR
            rw -= sqR
          } else if (dir === 1) {
            // Top square of side rw
            sqR = rw
            cx = rx
            cy = ry + sqR
            startA = 1.5 * Math.PI
            endA = 2 * Math.PI
            ry += sqR
            rh -= sqR
          } else if (dir === 2) {
            // Right square of side rh
            sqR = rh
            cx = rx + rw - sqR
            cy = ry
            startA = 0
            endA = 0.5 * Math.PI
            rw -= sqR
          } else {
            // Bottom square of side rw
            sqR = rw
            cx = rx + sqR
            cy = ry + rh - sqR
            startA = 0.5 * Math.PI
            endA = Math.PI
            rh -= sqR
          }

          // Subtle subdivision line for i >= 1
          if (i >= 1) {
            if (dir === 1) {
              elements.push({
                kind: 'segment',
                id: `spiral-div-${i}`,
                a: { x: rx, y: ry },
                b: { x: rx + rw, y: ry },
                step: 4,
                style: 'gold',
                dashed: true,
                width: 1.2,
              })
            } else if (dir === 2) {
              elements.push({
                kind: 'segment',
                id: `spiral-div-${i}`,
                a: { x: rx + rw, y: ry },
                b: { x: rx + rw, y: ry + rh },
                step: 4,
                style: 'gold',
                dashed: true,
                width: 1.2,
              })
            } else if (dir === 3) {
              elements.push({
                kind: 'segment',
                id: `spiral-div-${i}`,
                a: { x: rx, y: ry + rh },
                b: { x: rx + rw, y: ry + rh },
                step: 4,
                style: 'gold',
                dashed: true,
                width: 1.2,
              })
            } else {
              elements.push({
                kind: 'segment',
                id: `spiral-div-${i}`,
                a: { x: rx, y: ry },
                b: { x: rx, y: ry + rh },
                step: 4,
                style: 'gold',
                dashed: true,
                width: 1.2,
              })
            }
          }

          elements.push({
            kind: 'arc',
            id: `spiral-arc-${i}`,
            center: { x: cx, y: cy },
            r: sqR,
            startAngle: startA,
            endAngle: endA,
            ccw: false,
            step: 4,
            style: 'crimson',
            width: 2.8,
          })
        }
      }

      return {
        elements,
        measurements: [
          { label: 'Négyzet oldala (a)', value: fmt(aU), accent: 'blue' },
          { label: 'Aranytéglalap alapja (AE)', value: fmt(aeU), accent: 'gold' },
          { label: 'Kiegészítés (BE)', value: fmt(beU), accent: 'emerald' },
          {
            label: 'AE / AD arány',
            value: fmt(aeU / aU, 4),
            accent: 'gold',
            note: '= φ',
          },
          {
            label: 'BC / BE arány',
            value: fmt(aU / beU, 4),
            accent: 'emerald',
            note: '= φ',
          },
        ],
      }
    },
    proofIntro:
      'Ennél a módszernél még gyöktelenítésre sincs szükség — a $\\varphi = \\frac{1+\\sqrt{5}}{2}$ képlet közvetlenül kiugrik a rajzból!',
    proofSteps: [
      {
        title: '1. Az MC átló hossza',
        explanation:
          'Az $ABCD$ négyzet oldala $a$, $M$ pedig az $AB$ felezőpontja, ezért $MB = \\frac{a}{2}$ és $BC = a$. A Püthagorasz-tétel az $MBC$ derékszögű háromszögre:',
        math: 'MC = \\sqrt{\\left(\\frac{a}{2}\\right)^2 + a^2} = \\sqrt{\\frac{5}{4}a^2} = \\frac{\\sqrt{5}}{2}a',
        relatedStep: 2,
      },
      {
        title: '2. Az AE oldal hossza',
        explanation:
          'Mivel $E$-t az $M$ középpontú, $MC$ sugarú körívvel kaptuk, $ME = MC = \\frac{\\sqrt{5}}{2}a$. A teljes hossz az $AM$ és $ME$ összege:',
        math: 'AE = AM + ME = \\frac{a}{2} + \\frac{\\sqrt{5}}{2}a = \\frac{1+\\sqrt{5}}{2}a = \\varphi \\cdot a',
        relatedStep: 3,
      },
      {
        title: '3. Miért aranytéglalap a maradék BEFC is?',
        explanation:
          'A kisebb téglalap oldalai $BC = a$ és $BE = AE - a = (\\varphi - 1)a$. Mivel $\\varphi - 1 = \\frac{1}{\\varphi}$, a két oldal aránya:',
        math: '\\frac{BC}{BE} = \\frac{a}{(\\varphi - 1)a} = \\frac{1}{1/\\varphi} = \\varphi',
        relatedStep: 4,
      },
    ],
    proofConclusion:
      'Ha egy aranytéglalapból levágunk egy négyzetet, a maradék mindig egy újabb, kisebb aranytéglalap. Ezt a végtelenségig ismételve jön létre a logaritmikus arany spirál.',
    funFacts: [
      {
        title: 'Építészet és design',
        body: 'Az aranytéglalap arányai (kb. 1 : 1,618) sokak szerint különösen harmonikusak; gyakran idézik a görög Parthenón, reneszánsz festmények és modern tipográfiai rácsok kapcsán.',
      },
      {
        title: 'Kapcsolat a Fibonacci-számokkal',
        body: 'Ha az arany spirál négyzeteinek oldalait egész számokkal közelítjük (1, 1, 2, 3, 5, 8, 13, 21...), pontosan a Fibonacci-sorozatot kapjuk!',
      },
    ],
    tryItPrompts: [
      'Állítsd az „Arany spirál íveinek száma” csúszkát 6-ra, majd húzd a B pontot jobbra-balra!',
      'Figyeld meg a mérési sávban, hogy a nagy téglalap (AE/AD) és a kis téglalap (BC/BE) aránya mindig pontosan megegyezik.',
    ],
    quiz: [
      {
        question: 'Mi történik, ha egy aranytéglalapból levágjuk a rövidebb oldalával megegyező oldalú négyzetet?',
        options: [
          'Két egybevágó négyzetet kapunk',
          'A maradék egy újabb aranytéglalap lesz',
          'A maradék oldalainak aránya 2 : 1 lesz',
          'A maradék oldalainak aránya √2 : 1 lesz',
        ],
        correctIndex: 1,
        explanation:
          'Mivel 1 / (φ − 1) = φ, a levágás után megmaradó téglalap pontosan hasonló az eredeti aranytéglalaphoz.',
      },
    ],
  },

  // =========================================================================
  // 1.3 SZABÁLYOS ÖTSZÖG ÉS PENTAGRAMMA
  // =========================================================================
  {
    id: 'golden-pentagon',
    categoryId: 'golden-ratio',
    title: 'Aranymetszés — Szabályos ötszög és pentagramma',
    shortTitle: '3. Ötszög és pentagramma',
    subtitle: 'Hogyan osztják egymást aranymetszéssel a szabályos ötszög átlói?',
    difficulty: 'Közép',
    durationMin: 7,
    summary:
      'A szabályos ötszög minden egyes átlója φ-szerese az oldalnak, az ötágú csillag (pentagramma) metszéspontjai pedig önmagukban is aranymetszést hoznak létre.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 222 },
      V0: { x: 350, y: 58 },
    },
    controlPoints: [
      {
        id: 'V0',
        label: 'A',
        hint: 'Húzd el az A csúcsot az ötszög átméretezéséhez vagy elforgatásához!',
        constrain: (p, pts) => {
          const O = pts.O
          const d = dist(p, O)
          const r = Math.max(85, Math.min(182, d))
          const dir = d < 1e-4 ? { x: 0, y: -1 } : norm(sub(p, O))
          return add(O, scale(dir, r))
        },
      },
    ],
    steps: [
      {
        title: 'A szabályos ötszög',
        description:
          'Körbe írunk egy $ABCDE$ szabályos ötszöget (minden oldala $a$, minden belső szöge $108^\\circ$). Húzd körbe az $A$ csúcsot az elforgatáshoz!',
        math: '\\text{Belső szög} = \\frac{(5-2)\\cdot 180^\\circ}{5} = 108^\\circ',
      },
      {
        title: 'Az aranyháromszög megjelenése',
        description:
          'Behúzzuk az $A$ csúcsból induló két átlót ($AC$ és $AD$). Az így kapott $ACD$ háromszög szögei $36^\\circ, 72^\\circ, 72^\\circ$ — ezt nevezzük **aranyháromszögnek**!',
        math: '\\angle CAD = 36^\\circ, \\quad \\angle ACD = \\angle ADC = 72^\\circ',
      },
      {
        title: 'A BE átló kettéosztja az AC átlót',
        description:
          'Behúzzuk a $BE$ átlót, amely az $AC$ átlót a $P$ pontban metszi. Szögszámolással azonnal látszik, hogy a kis $PCD$ háromszög is $36^\\circ\\text{–}72^\\circ\\text{–}72^\\circ$ szögű, tehát hasonló a nagy $ACD$ háromszöghöz!',
        math: '\\triangle ACD \\sim \\triangle CDP \\;\\Longrightarrow\\; \\frac{AC}{CD} = \\frac{CD}{PC} = \\varphi',
      },
      {
        title: 'A teljes pentagramma és a belső ötszög',
        description:
          'Ha mind az 5 átlót behúzzuk, megkapjuk a püthagoreusok jelképét, a **pentagrammát**. Minden átló metszéspontja aranymetszéssel osztja a szakaszokat, középen pedig egy kisebb szabályos ötszög születik!',
        math: '\\frac{d}{a} = \\frac{AP}{PC} = \\frac{a}{PQ} = \\varphi \\approx 1{,}6180',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const V0 = pts.V0
      const R = dist(O, V0)
      const V: Vec2[] = Array.from({ length: 5 }, (_, k) =>
        rotate(V0, O, (k * 2 * Math.PI) / 5)
      )
      const [A, B, C, D, E] = V

      // Intersection P of AC and BE; Q of AD and BE
      // By exact geometry of pentagon: AP = side = a, PC = d - a = d/phi^2? Wait:
      // Actually in pentagon: ABPE is a rhombus? Let's verify:
      // Angles of ABPE: BE || CD, AC || DE -> so P = AC ∩ BE forms parallelogram APDE? Wait:
      // Side DE || AC? Vector from D to E: angles 3*72=216 and 4*72=288 -> midpoint 252.
      // Vector from A to C: 0 and 144 -> midpoint 72 -> parallel to DE!
      // And BE || CD! So in quadrilateral APDE? Wait: A-B-C-D-E clockwise.
      // Let's compute exact intersection using exact ratio!
      const side = dist(A, B)
      const diag = dist(A, C)
      // AP / AC = 1 / phi (Wait: AP = a? Let's check: in triangle ABP, angle BAP = 36, angle ABP = 36? Wait:
      // In triangle ABE: angle BAE = 108, so angle ABE = 36, angle AEB = 36.
      // In triangle ABC: angle BAC = 36!
      // So in triangle ABP: angle BAP = 36, angle ABP = 36 -> AP = BP!
      // Meanwhile angle BPC = 72, angle BCP = 72 (wait: angle ACB = 36, angle ACD = 72; angle CBP = 108 - 36 = 72!
      // So in triangle BCP: angle CBP = 72, angle BCP = 36 -> angle BPC = 72! Therefore BC = PC = a!!
      // YES! Thank goodness we checked! PC = a (the side!), and AP = d - a!
      // Let's double check: AC = d = phi * a, PC = a, so AP = (phi - 1) * a = a / phi!
      // And PC / AP = a / ((phi-1)*a) = phi!
      // Let's compute P directly as lerp(A, C, 1 - side / diag)!
      const tP = 1 - side / diag
      const P = lerp(A, C, tP)
      const Q = lerp(A, D, tP)
      // All 5 inner pentagon vertices (intersections of diagonals):
      const inner: Vec2[] = Array.from({ length: 5 }, (_, k) =>
        lerp(V[k], V[(k + 2) % 5], tP)
      )

      const unitScale = 10 / 164
      const aU = side * unitScale
      const dU = diag * unitScale
      const apU = dist(A, P) * unitScale
      const pcU = dist(P, C) * unitScale

      const labelOffsetFromO = (p: Vec2, distOut = 20): Vec2 => scale(norm(sub(p, O)), distOut)

      const elements: SceneElement[] = [
        // Step 0: Circumcircle + regular pentagon
        {
          kind: 'circle',
          id: 'circ-O',
          center: O,
          r: R,
          step: 0,
          style: 'construction',
        },
        {
          kind: 'polygon',
          id: 'poly-pent',
          points: V,
          step: 0,
          style: 'primary',
          width: 2.5,
          fill: 'rgba(37, 99, 235, 0.06)',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          style: 'muted',
          radius: 3.5,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: labelOffsetFromO(A, 20),
          style: 'crimson',
          draggableId: 'V0',
        },
        ...(['B', 'C', 'D', 'E'] as const).map((lbl, idx) => ({
          kind: 'point' as const,
          id: `pt-${lbl}`,
          p: V[idx + 1],
          step: 0,
          label: lbl,
          labelOffset: labelOffsetFromO(V[idx + 1], 18),
          style: 'primary' as const,
        })),

        // Step 1: Golden triangle ACD
        {
          kind: 'polygon',
          id: 'tri-ACD',
          points: [A, C, D],
          step: 1,
          style: 'gold',
          width: 0,
          fill: 'rgba(217, 119, 6, 0.14)',
        },
        {
          kind: 'segment',
          id: 'diag-AC',
          a: A,
          b: C,
          step: 1,
          style: 'gold',
          width: 2.8,
        },
        {
          kind: 'segment',
          id: 'diag-AD',
          a: A,
          b: D,
          step: 1,
          style: 'gold',
          width: 2.8,
        },
        {
          kind: 'angleArc',
          id: 'ang-CAD',
          vertex: A,
          p1: C,
          p2: D,
          r: 34,
          step: 1,
          label: '36°',
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-ADC',
          vertex: D,
          p1: A,
          p2: C,
          r: 26,
          step: 1,
          label: '72°',
          style: 'primary',
        },

        // Step 2: Diagonal BE -> P, Q dividing AC into golden segments
        {
          kind: 'segment',
          id: 'diag-BE',
          a: B,
          b: E,
          step: 2,
          style: 'violet',
          width: 2.4,
        },
        {
          kind: 'segment',
          id: 'seg-PC-gold',
          a: P,
          b: C,
          step: 2,
          style: 'gold',
          width: 4.5,
          label: `a = ${fmt(pcU)}`,
          labelOffset: scale(perpCCW(norm(sub(C, A))), 16),
        },
        {
          kind: 'segment',
          id: 'seg-AP-em',
          a: A,
          b: P,
          step: 2,
          style: 'emerald',
          width: 4.5,
          label: fmt(apU),
          labelOffset: scale(perpCCW(norm(sub(C, A))), 16),
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 2,
          label: 'P',
          labelOffset: { x: 14, y: -12 },
          style: 'gold',
          radius: 5.5,
        },
        {
          kind: 'point',
          id: 'pt-Q',
          p: Q,
          step: 2,
          label: 'Q',
          labelOffset: { x: -14, y: -12 },
          style: 'violet',
          radius: 4.5,
        },

        // Step 3: Remaining diagonals BD, CE -> full pentagram + inner pentagon
        {
          kind: 'segment',
          id: 'diag-BD',
          a: B,
          b: D,
          step: 3,
          style: 'violet',
          width: 2.1,
        },
        {
          kind: 'segment',
          id: 'diag-CE',
          a: C,
          b: E,
          step: 3,
          style: 'violet',
          width: 2.1,
        },
        {
          kind: 'polygon',
          id: 'poly-inner',
          points: inner,
          step: 3,
          style: 'emerald',
          width: 2.2,
          fill: 'rgba(5, 150, 105, 0.16)',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Oldalhossz (a = PC)', value: fmt(aU), accent: 'blue' },
          { label: 'Átló hossza (d = AC)', value: fmt(dU), accent: 'gold' },
          { label: 'Kisebb szakasz (AP)', value: fmt(apU), accent: 'emerald' },
          {
            label: 'Átló / Oldal (d / a)',
            value: fmt(diag / side, 4),
            accent: 'gold',
            note: '= φ',
          },
          {
            label: 'PC / AP arány',
            value: fmt(dist(P, C) / dist(A, P), 4),
            accent: 'emerald',
            note: '= φ',
          },
        ],
      }
    },
    proofIntro:
      'A szabályos ötszögben a belső szögek szimmetriája miatt két hasonló egyenlő szárú háromszög rejtőzik egymásban — ebből egyetlen soros aránypárral kijön az aranymetszés!',
    proofSteps: [
      {
        title: '1. Szögek kiszámítása',
        explanation:
          'A szabályos ötszög minden belső szöge $108^\\circ$. Az $ABC$ egyenlő szárú háromszög csúcsszöge $108^\\circ$, ezért az alapon fekvő szögei $\\frac{180^\\circ - 108^\\circ}{2} = 36^\\circ$-osak. Ugyanez igaz az $ABE$ és $ADE$ háromszögekre is, így az $ACD$ háromszög szögei $36^\\circ, 72^\\circ, 72^\\circ$.',
        math: '\\angle BAC = \\angle DAE = 36^\\circ \\;\\Longrightarrow\\; \\angle CAD = 108^\\circ - 72^\\circ = 36^\\circ',
        relatedStep: 1,
      },
      {
        title: '2. Egyenlő szárú háromszögek azonosítása',
        explanation:
          'Nézzük a $BCP$ háromszöget: $\\angle BCP = 36^\\circ$, $\\angle CBP = 108^\\circ - 36^\\circ = 72^\\circ$, ezért $\\angle BPC = 72^\\circ$ is! Tehát $BCP$ egyenlő szárú, vagyis $PC = BC = a$. Hasonlóan $ABP$-ben $AP = BP = d - a$.',
        math: 'PC = a, \\qquad AP = d - a',
        relatedStep: 2,
      },
      {
        title: '3. Hasonlóságból az aranymetszés egyenlete',
        explanation:
          'A nagy $ACD$ és a kis $BCP$ háromszög szögei megegyeznek ($36^\\circ, 72^\\circ, 72^\\circ$), tehát hasonlóak! A megfelelő oldalak aránya egyenlő:',
        math: '\\frac{d}{a} = \\frac{a}{d - a} \\;\\Longrightarrow\\; \\left(\\frac{d}{a}\\right)^2 - \\frac{d}{a} - 1 = 0',
        relatedStep: 2,
      },
      {
        title: '4. A másodfokú egyenlet pozitív gyöke',
        explanation:
          'Jelöljük $x = \\frac{d}{a}$-val az átló és az oldal arányát! Az $x^2 - x - 1 = 0$ egyenlet pozitív megoldása pontosan $\\varphi$:',
        math: 'x = \\frac{1 + \\sqrt{1 + 4}}{2} = \\frac{1 + \\sqrt{5}}{2} = \\varphi',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'A szabályos ötszögben az átló és az oldal aránya pontosan $\\varphi$, és minden átló-metszéspont aranymetszéssel osztja az átlókat.',
    funFacts: [
      {
        title: 'A püthagoreusok titkos jele',
        body: 'Püthagorasz tanítványai a pentagrammát használták egymás felismerésére, mert lenyűgözte őket, hogy ugyanaz az arány ismétlődik benne a végtelenségig.',
      },
      {
        title: 'Irracionális számok felfedezése',
        body: 'Egyes történészek szerint Hippaszosz nem is a négyzet átlóján (√2), hanem éppen a pentagramma végtelenül csökkenő ötszögein fedezte fel az irracionális számokat!',
      },
    ],
    tryItPrompts: [
      'Forgasd el az A csúcsot 360°-kal és nagyítsd/kicsinyítsd a kört — figyeld, ahogy a d / a és PC / AP arány sziklaszilárdan 1,6180 marad!',
    ],
    quiz: [
      {
        question: 'Mekkorák a szabályos ötszögben keletkező aranyháromszög (ACD) szögei?',
        options: ['30°, 75°, 75°', '36°, 72°, 72°', '45°, 67,5°, 67,5°', '60°, 60°, 60°'],
        correctIndex: 1,
        explanation:
          'Az ötszög csúcsából induló átlók 36°-os részekre osztják a 108°-os belső szöget, így az ACD háromszög szögei 36°, 72° és 72°.',
      },
    ],
  },

  // =========================================================================
  // 1.4 ODOM-MÓDSZER (EGYENLŐ OLDALÚ HÁROMSZÖG + KÖRÉ ÍRT KÖR)
  // =========================================================================
  {
    id: 'golden-odom',
    categoryId: 'golden-ratio',
    title: 'Aranymetszés — Odom-módszer',
    shortTitle: '4. Odom-módszer (3 lépés)',
    subtitle: 'Egyetlen egyenlő oldalú háromszög, a köré írt köre és egy középvonal: kész az aranymetszés!',
    difficulty: 'Közép',
    durationMin: 5,
    summary:
      'George Odom amerikai művész 1982-ben fedezte fel ezt a lenyűgözően elegáns konstrukciót: egy szabályos háromszög középvonalát a köré írt körig meghosszabbítva azonnal aranymetszést kapunk.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 222 },
      A: { x: 350, y: 58 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd el az A csúcsot a kör és a háromszög méretének vagy szögének módosításához!',
        constrain: (p, pts) => {
          const O = pts.O
          const d = dist(p, O)
          const r = Math.max(85, Math.min(182, d))
          const dir = d < 1e-4 ? { x: 0, y: -1 } : norm(sub(p, O))
          return add(O, scale(dir, r))
        },
      },
    ],
    steps: [
      {
        title: 'Egyenlő oldalú háromszög és köré írt kör',
        description:
          'Veszünk egy $ABC$ egyenlő oldalú háromszöget és a köré írt $k$ kört (középpontja $O$).',
        math: 'AB = BC = CA = 2a',
      },
      {
        title: 'A két oldal felezőpontja és a DE középvonal',
        description:
          'Kijelöljük az $AB$ oldal $D$ felezőpontját és az $AC$ oldal $E$ felezőpontját, majd összekötjük őket. A $DE$ középvonal hossza pontosan az oldal fele ($a$).',
        math: 'AD = DB = AE = EC = a, \\quad DE = a',
      },
      {
        title: 'Meghosszabbítás a köré írt körig (F pont)',
        description:
          'Meghosszabbítjuk a $DE$ szakaszt az $E$ ponton túl, amíg metszi a köré írt kört az $F$ pontban. Ezzel már készen is vagyunk!',
        math: '\\frac{DE}{EF} = \\frac{DF}{DE} = \\varphi \\approx 1{,}6180',
      },
      {
        title: 'A szimmetrikus G pont — kulcs a bizonyításhoz',
        description:
          'Ha a $DE$ szakaszt a másik irányba is meghosszabbítjuk a körig ($G$ pont), szimmetria miatt $GD = EF = x$. Az $AC$ és $GF$ húrok metszéspontjára alkalmazott szelőtétel egy csapásra bebizonyítja az aranymetszést!',
        math: 'GE \\cdot EF = AE \\cdot EC \\;\\Longrightarrow\\; (a + x)x = a^2',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const A = pts.A
      const R = dist(O, A)
      const B = rotate(A, O, (2 * Math.PI) / 3)
      const C = rotate(A, O, (4 * Math.PI) / 3)
      const D = mid(A, B)
      const E = mid(A, C)
      const H = mid(D, E)

      // Half-chord length of line DE inside circle (O, R):
      // Distance from O to H is R / 4
      const halfChord = Math.sqrt(Math.max(0, R * R - (R / 4) * (R / 4)))
      const dirDE = norm(sub(E, D))
      const F = add(H, scale(dirDE, halfChord))
      const G = sub(H, scale(dirDE, halfChord))

      const deLen = dist(D, E)
      const efLen = dist(E, F)
      const dfLen = dist(D, F)
      const unitScale = 10 / 164

      const out = (p: Vec2, dOut = 19): Vec2 => scale(norm(sub(p, O)), dOut)
      const perpUp = perpCCW(dirDE)

      const elements: SceneElement[] = [
        // Step 0: Circle + Equilateral triangle
        {
          kind: 'circle',
          id: 'circ-odom',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2.1,
        },
        {
          kind: 'polygon',
          id: 'tri-odom',
          points: [A, B, C],
          step: 0,
          style: 'primary',
          width: 2.4,
          fill: 'rgba(37, 99, 235, 0.07)',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          style: 'muted',
          radius: 3.5,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: out(A, 20),
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: out(B, 19),
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-C',
          p: C,
          step: 0,
          label: 'C',
          labelOffset: out(C, 19),
          style: 'primary',
        },

        // Step 1: Midpoints D, E and midsegment DE
        {
          kind: 'segment',
          id: 'seg-DE',
          a: D,
          b: E,
          step: 1,
          style: 'gold',
          width: 4.5,
          label: `a = ${fmt(deLen * unitScale)}`,
          labelOffset: scale(perpUp, 18),
        },
        {
          kind: 'point',
          id: 'pt-D',
          p: D,
          step: 1,
          label: 'D',
          labelOffset: scale(perpUp, -18),
          style: 'gold',
          radius: 5.5,
        },
        {
          kind: 'point',
          id: 'pt-E',
          p: E,
          step: 1,
          label: 'E',
          labelOffset: scale(perpUp, -18),
          style: 'gold',
          radius: 5.5,
        },

        // Step 2: Extension EF to circumcircle
        {
          kind: 'segment',
          id: 'seg-EF',
          a: E,
          b: F,
          step: 2,
          style: 'emerald',
          width: 4.5,
          label: `x = ${fmt(efLen * unitScale)}`,
          labelOffset: scale(perpUp, 18),
        },
        {
          kind: 'point',
          id: 'pt-F',
          p: F,
          step: 2,
          label: 'F',
          labelOffset: out(F, 19),
          style: 'emerald',
          radius: 6,
        },

        // Step 3: Symmetric extension GD + highlighted chord AC for intersecting chords theorem
        {
          kind: 'segment',
          id: 'seg-GD',
          a: G,
          b: D,
          step: 3,
          style: 'violet',
          width: 3,
          dashed: true,
          label: 'x',
          labelOffset: scale(perpUp, 16),
        },
        {
          kind: 'segment',
          id: 'seg-AE-proof',
          a: A,
          b: E,
          step: 3,
          style: 'violet',
          width: 3,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'seg-EC-proof',
          a: E,
          b: C,
          step: 3,
          style: 'violet',
          width: 3,
          ticks: 1,
        },
        {
          kind: 'point',
          id: 'pt-G',
          p: G,
          step: 3,
          label: 'G',
          labelOffset: out(G, 19),
          style: 'violet',
          radius: 5.5,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Középvonal (DE = a)', value: fmt(deLen * unitScale), accent: 'gold' },
          { label: 'Külső rész (EF = x)', value: fmt(efLen * unitScale), accent: 'emerald' },
          { label: 'Teljes szakasz (DF)', value: fmt(dfLen * unitScale), accent: 'blue' },
          {
            label: 'DE / EF arány',
            value: fmt(deLen / efLen, 4),
            accent: 'gold',
            note: '= φ',
          },
          {
            label: 'DF / DE arány',
            value: fmt(dfLen / deLen, 4),
            accent: 'emerald',
            note: '= φ',
          },
        ],
      }
    },
    proofIntro:
      'Ez a bizonyítás igazi matematikai gyöngyszem: mindössze a kör két metsző húrjának tételét (húrtétel) használja!',
    proofSteps: [
      {
        title: '1. Szakaszok jelölése és szimmetria',
        explanation:
          'Legyen a háromszög oldala $2a$. Mivel $D$ és $E$ felezőpontok, $AE = EC = a$, és a középvonal hossza is $DE = a$. Jelöljük $EF = x$-szel! Az ábra tengelyes szimmetriája miatt a másik oldalon $GD = EF = x$.',
        math: 'DE = AE = EC = a, \\qquad GD = EF = x',
        relatedStep: 3,
      },
      {
        title: '2. A két metsző húr tétele az E pontban',
        explanation:
          'A kör belsejében az $AC$ és a $GF$ húrok az $E$ pontban metszik egymást. A húrok tétele szerint a két-két darab szorzata egyenlő:',
        math: 'GE \\cdot EF = AE \\cdot EC',
        relatedStep: 3,
      },
      {
        title: '3. Behelyettesítés és osztás x²-tel',
        explanation:
          'Mivel $GE = GD + DE = x + a$, behelyettesítve kapjuk az aranymetszés pontos egyenletét:',
        math: '(a + x) \\cdot x = a \\cdot a \\;\\Longrightarrow\\; a^2 - ax - x^2 = 0',
        relatedStep: 3,
      },
      {
        title: '4. Megoldás az a / x arányra',
        explanation:
          'Osszuk el az egyenlet mindkét oldalát $x^2$-tel, és jelöljük $t = \\frac{a}{x}$-szel:',
        math: 't^2 - t - 1 = 0 \\;\\Longrightarrow\\; t = \\frac{DE}{EF} = \\frac{1+\\sqrt{5}}{2} = \\varphi',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Három sor algebra, négy szakasz, nulla bonyolult szögszámítás — ezért tartják az Odom-módszert a világ egyik legelegánsabb aranymetszés-szerkesztésének!',
    funFacts: [
      {
        title: 'Egy művész fedezte fel 1982-ben',
        body: 'George Odom (1941–2010) nem hivatásos matematikus, hanem képzőművész volt, aki levelet írt a híres geometrikusnak, H. S. M. Coxeternek — ő publikálta a felfedezést az American Mathematical Monthly folyóiratban.',
      },
    ],
    tryItPrompts: [
      'Forgasd el az A pontot! Figyeld meg, hogy az egyenlő oldalú háromszög bármekkora körben megőrzi az aranymetszést.',
    ],
    quiz: [
      {
        question: 'Melyik körgeometriai tétel bizonyítja legegyszerűbben az Odom-módszert?',
        options: [
          'A kerületi szögek tétele',
          'A metsző húrok tétele (GE · EF = AE · EC)',
          'A koszinusztétel',
          'A Pitagorasz-tétel',
        ],
        correctIndex: 1,
        explanation:
          'A GF és AC húrok az E pontban metszik egymást, így GE · EF = AE · EC azonnal az (a + x)x = a² aranymetszés-egyenletet adja.',
      },
    ],
  },
]
