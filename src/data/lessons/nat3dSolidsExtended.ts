import { fmt } from '../../engine/math2d'
import {
  rotateAroundAxis,
  surfaceCone,
  surfaceCuboid,
  surfaceCylinder,
  vec3,
  volumeCuboid,
  volumeCylinder,
  volumePyramid,
  type Vec3,
} from '../../engine/math3d'
import type { Lesson, Scene3DElement } from '../../types/geometry'

const EMPTY_2D = () => ({ elements: [], measurements: [] })

const rotPoly = (pts: Vec3[], origin: Vec3, dir: Vec3, rad: number) =>
  pts.map((p) => rotateAroundAxis(p, origin, dir, rad))

export const NAT_3D_EXTENDED_LESSONS: Lesson[] = [
  // =========================================================================
  // 3D-4 (5–6. ÉVFOLYAM): TÉGLATEST KITERÍTHETŐ TESTHÁLÓJA, FELSZÍNE, TÉRFOGATA
  // =========================================================================
  {
    id: 'cuboid-net-3d',
    categoryId: 'grade-5-6',
    mode: '3d',
    initialCamera3D: { yaw: 0.62, pitch: 0.5, distance: 16, scale: 50 },
    title: 'Téglatest kiteríthető testhálója, felszíne és térfogata (3D)',
    shortTitle: 'Téglatest testhálója (3D)',
    subtitle: 'Hajtsd ki 3D-ből síkba a téglatest 3 különböző színű téglalap-párját: A = 2(ab + ac + bc)!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'A téglatestnek 6 téglalaplapja van, amelyek 3 egymással szemközti, egybevágó párt alkotnak! A csúszkával kiterítheted síkba, és élőben láthatod, honnan jön az A = 2(ab + ac + bc) felszín- és V = a·b·c térfogatképlet.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Téglatest kiterítése (3D → 2D)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 40,
      formatValue: (v) => (v === 0 ? 'Zárt téglatest (3D)' : v === 100 ? 'Kiterített testháló (2D)' : `${v}% kihajtva`),
    },
    steps: [
      {
        title: 'Alaplap (a × b kék téglalap)',
        description:
          'A téglatest élei $a = 5\\text{ cm}$, $b = 3\\text{ cm}$ és $c = 2{,}5\\text{ cm}$. Az alsó alaplap egy $a \\times b$ méretű kék téglalap ($T_{\\text{alap}} = 15\\text{ cm}^2$).',
        math: 'T_{\\text{alap}} = a \\cdot b = 5 \\cdot 3 = 15\\text{ cm}^2',
      },
      {
        title: '4 oldallap (2 arany a×c és 2 smaragd b×c téglalap)',
        description:
          'Az alaplap éleihez csatlakozik a palást $4$ téglalapja: elöl és hátul $a \\times c$ (arany), balra és jobbra pedig $b \\times c$ (smaragd). Kiterítve gyönyörűen látszanak a párok!',
        math: 'T_{\\text{palást}} = 2ac + 2bc',
      },
      {
        title: 'Fedőlap bezárása — A = 2(ab + ac + bc) és V = abc!',
        description:
          'A hátsó lap felső élén nyílik/záródik a $6.$ téglalap (a felső $a \\times b$ fedőlap). Összeadva a 3 színpárt megkapjuk a teljes felszínt, az alapterület és a magasság szorzata pedig a térfogat!',
        math: 'A = 2(ab + ac + bc) = 70\\text{ cm}^2, \\qquad V = a \\cdot b \\cdot c = 37{,}5\\text{ cm}^3',
        tip: 'Kattints 100%-os kiterítésnél a „Felül” gombra: felülnézetből megszámolhatod mind a 3 azonos színű téglalap-párt!',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (unfoldPct) => {
      // Visual 3D dimensions proportional to a=5 cm, b=3 cm, c=2.5 cm (scale 0.45)
      const aCm = 5.0
      const bCm = 3.0
      const cCm = 2.5
      const sc = 0.44
      const a = aCm * sc // x width = 2.2
      const b = bCm * sc // z depth = 1.32
      const c = cCm * sc // y height = 1.1
      const hx = a / 2
      const hz = b / 2
      const y0 = -0.65

      const t = (100 - unfoldPct) / 100
      const fold = t * (Math.PI / 2)

      // Base rectangle on y = y0: B0 front-left, B1 front-right, B2 back-right, B3 back-left
      const B0 = vec3(-hx, y0, hz)
      const B1 = vec3(hx, y0, hz)
      const B2 = vec3(hx, y0, -hz)
      const B3 = vec3(-hx, y0, -hz)

      // Front face (a × c, gold) attached to B0 -> B1
      const frontFlat = [B0, B1, vec3(hx, y0, hz + c), vec3(-hx, y0, hz + c)]
      const frontFace = rotPoly(frontFlat, B0, vec3(1, 0, 0), -fold)

      // Back face (a × c, gold) attached to B3 -> B2
      const backFlat = [B3, B2, vec3(hx, y0, -hz - c), vec3(-hx, y0, -hz - c)]
      const backFace = rotPoly(backFlat, B3, vec3(1, 0, 0), fold)

      // Right face (b × c, emerald) attached to B1 -> B2
      const rightFlat = [B1, B2, vec3(hx + c, y0, -hz), vec3(hx + c, y0, hz)]
      const rightFace = rotPoly(rightFlat, B1, vec3(0, 0, 1), fold)

      // Left face (b × c, emerald) attached to B0 -> B3
      const leftFlat = [B0, B3, vec3(-hx - c, y0, -hz), vec3(-hx - c, y0, hz)]
      const leftFace = rotPoly(leftFlat, B0, vec3(0, 0, 1), -fold)

      // Top face (a × b, primary blue) attached to back face's far edge z = -hz - c
      const topFlat = [
        vec3(-hx, y0, -hz - c),
        vec3(hx, y0, -hz - c),
        vec3(hx, y0, -hz - c - b),
        vec3(-hx, y0, -hz - c - b),
      ]
      const topStage1 = rotPoly(topFlat, vec3(-hx, y0, -hz - c), vec3(1, 0, 0), fold)
      const topFace = rotPoly(topStage1, B3, vec3(1, 0, 0), fold)

      const A = surfaceCuboid(aCm, bCm, cCm)
      const V = volumeCuboid(aCm, bCm, cCm)

      const elements: Scene3DElement[] = [
        { kind: 'face3d', id: 'cub-base', points: [B0, B1, B2, B3], step: 0, style: 'primary', opacity: 0.44 },
        { kind: 'face3d', id: 'cub-front', points: frontFace, step: 1, style: 'gold', opacity: 0.4 },
        { kind: 'face3d', id: 'cub-back', points: backFace, step: 1, style: 'gold', opacity: 0.38 },
        { kind: 'face3d', id: 'cub-left', points: leftFace, step: 1, style: 'emerald', opacity: 0.4 },
        { kind: 'face3d', id: 'cub-right', points: rightFace, step: 1, style: 'emerald', opacity: 0.4 },
        { kind: 'face3d', id: 'cub-top', points: topFace, step: 2, style: 'primary', opacity: 0.46 },
        // Dimension callouts on base edges
        {
          kind: 'segment3d',
          id: 'edge-a',
          a: B0,
          b: B1,
          step: 0,
          style: 'primary',
          width: 3,
          label: `a = ${fmt(aCm, 1)}`,
          alwaysOnTop: true,
        },
        {
          kind: 'segment3d',
          id: 'edge-b',
          a: B1,
          b: B2,
          step: 0,
          style: 'emerald',
          width: 3,
          label: `b = ${fmt(bCm, 1)}`,
          alwaysOnTop: true,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Élek (a ; b ; c)', value: `${fmt(aCm, 1)} ; ${fmt(bCm, 1)} ; ${fmt(cCm, 1)} cm`, accent: 'blue' },
          { label: '3 lappár (ab / ac / bc)', value: '15 / 12,5 / 7,5 cm²', accent: 'gold' },
          { label: 'Felszín A = 2(ab+ac+bc)', value: `${fmt(A, 1)} cm²`, accent: 'emerald' },
          { label: 'Térfogat V = a·b·c', value: `${fmt(V, 1)} cm³`, accent: 'violet' },
        ],
      }
    },
    proofIntro: 'A téglatest kiterítése azonnal láthatóvá teszi, miért szerepel minden oldalpár pontosan kétszer a felszínképletben!',
    proofSteps: [
      {
        title: '1. Három színű téglalap-pár → Felszín',
        explanation: 'A kék alap- és fedőlap területe $2ab$, a két arany elülső/hátsó lap $2ac$, a két smaragd oldallap $2bc$. Összegezve:',
        math: 'A = 2ab + 2ac + 2bc = 2(ab + ac + bc)',
        relatedStep: 2,
      },
      {
        title: '2. Rétegenkénti kitöltés → Térfogat',
        explanation: 'Az alsó rétegbe $a \\cdot b$ darab egységkocka fér, és pontosan $c$ ilyen réteg áll egymáson:',
        math: 'V = T_{\\text{alap}} \\cdot c = a \\cdot b \\cdot c',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'A kocka a téglatest különleges esete ($a = b = c$), ahol $A = 2(a^2+a^2+a^2) = 6a^2$ és $V = a^3$.',
    funFacts: [
      {
        title: 'Csomagolástan a való életben!',
        body: 'A kartondoboz-gyárak pontosan ezt a 2D testhálót vágják ki egyetlen sík kartonlapból, majd 90°-ban felhajtják az élek mentén!',
      },
    ],
    tryItPrompts: [
      'Húzd a kiterítés csúszkát 0%-ról 100%-ra, majd nyomd meg a „Felül” gombot!',
      'Forgasd körbe 3D-ben és ellenőrizd, hogy minden színű téglalapból pontosan 2 db van!',
    ],
    quiz: [
      {
        question: 'Egy téglatest élei a = 4 cm, b = 3 cm, c = 2 cm. Mennyi a felszíne és a térfogata?',
        options: ['A = 26 cm², V = 24 cm³', 'A = 52 cm², V = 24 cm³', 'A = 52 cm², V = 18 cm³', 'A = 48 cm², V = 24 cm³'],
        correctIndex: 1,
        explanation: 'A = 2·(4·3 + 4·2 + 3·2) = 2·(12 + 8 + 6) = 52 cm², V = 4 · 3 · 2 = 24 cm³.',
      },
    ],
  },

  // =========================================================================
  // 3D-5 (7–8. ÉVFOLYAM): SZABÁLYOS NÉGYOLDALÚ GÚLA KITERÍTÉSE, FELSZÍNE, TÉRFOGATA
  // =========================================================================
  {
    id: 'pyramid-net-3d',
    categoryId: 'grade-8',
    mode: '3d',
    initialCamera3D: { yaw: 0.56, pitch: 0.44, distance: 16, scale: 52 },
    title: 'Szabályos négyoldalú gúla kiterítése, felszíne és térfogata (3D)',
    shortTitle: 'Négyoldalú gúla testhálója (3D)',
    subtitle: 'Nyisd szét a gúlát 4-ágú csillag-testhálóvá, és figyeld a belső Püthagorasz-háromszöget (m, a/2, mₒ)!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'A szabályos négyoldalú gúla egy négyzet alaplapból és 4 egybevágó egyenlő szárú háromszög oldallapból áll. A csúszkával kinyithatod síkba, zárt állapotban pedig megfigyelheted az m testmagasság és az mₒ oldallap-magasság kapcsolatát!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Gúla kiterítése csillaghálóvá (3D → 2D)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 30,
      formatValue: (v) => (v === 0 ? 'Zárt gúla (3D)' : v === 100 ? 'Csillag-testháló (2D)' : `${v}% nyitva`),
    },
    steps: [
      {
        title: 'Négyzet alaplap (Tₐ = a²) és testmagasság (m)',
        description:
          'Az alaplap $a = 6\\text{ cm}$ oldalú négyzet ($T_a = 36\\text{ cm}^2$). A közepéből függőlegesen emelkedik az $m = 4\\text{ cm}$ testmagasság a $S$ csúcsig.',
        math: 'T_a = a^2 = 36\\text{ cm}^2, \\qquad m = 4\\text{ cm}',
      },
      {
        title: 'Oldallap-magasság Püthagorasz-tétellel (mₒ = 5 cm)',
        description:
          'Az $m$ testmagasság, az alapél fele ($a/2 = 3\\text{ cm}$) és az oldallap magassága ($m_o$) derékszögű háromszöget alkot: $m_o = \\sqrt{3^2 + 4^2} = 5\\text{ cm}$!',
        math: 'm_o = \\sqrt{\\left(\\frac{a}{2}\\right)^2 + m^2} = \\sqrt{3^2 + 4^2} = 5\\text{ cm}',
      },
      {
        title: 'Csillag-testháló → Felszín (A = a² + 2amₒ) és Térfogat (V = a²m / 3)',
        description:
          'Nyisd szét $100\\%$-ra a gúlát! A palást $4$ darab $\\frac{a \\cdot m_o}{2}$ területű háromszögből áll ($T_p = 2am_o = 60\\text{ cm}^2$), a térfogat pedig a befoglaló hasáb pontosan egyharmada!',
        math: 'A = a^2 + 2am_o = 96\\text{ cm}^2, \\qquad V = \\frac{a^2 \\cdot m}{3} = 48\\text{ cm}^3',
        tip: 'Csúsztasd 0%-ra (zárt gúla), hogy lásd a belső piros-zöld derékszögű háromszöget, majd 100%-ra a síkbeli csillaghálóhoz!',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (unfoldPct) => {
      // Exact Pythagorean pyramid: a = 6 cm, h = a/2 = 3 cm, m = 4 cm => slant height m_o = 5 cm!
      const aCm = 6.0
      const mCm = 4.0
      const moCm = Math.hypot(aCm / 2, mCm) // exact 5.0 cm
      const sc = 0.34
      const a = aCm * sc
      const h = a / 2
      const m = mCm * sc
      const mo = moCm * sc
      const y0 = -0.75

      // Exact closed fold angle from flat outward on y = y0 to meeting at (0, y0 + m, 0):
      // z(gamma) = h + mo * cos(gamma) = 0 => cos(gamma) = -h / mo, sin(gamma) = m / mo
      const closedAngle = Math.acos(-h / mo)
      const t = (100 - unfoldPct) / 100
      const gamma = t * closedAngle

      const B0 = vec3(-h, y0, h)
      const B1 = vec3(h, y0, h)
      const B2 = vec3(h, y0, -h)
      const B3 = vec3(-h, y0, -h)

      // 4 triangular lateral faces lying flat outward on y = y0 before folding UP by gamma:
      const frontFace = rotPoly([B0, B1, vec3(0, y0, h + mo)], B0, vec3(1, 0, 0), -gamma)
      const backFace = rotPoly([B2, B3, vec3(0, y0, -h - mo)], B3, vec3(1, 0, 0), gamma)
      const rightFace = rotPoly([B1, B2, vec3(h + mo, y0, 0)], B1, vec3(0, 0, 1), gamma)
      const leftFace = rotPoly([B3, B0, vec3(-h - mo, y0, 0)], B0, vec3(0, 0, 1), -gamma)

      const O = vec3(0, y0, 0)
      const Apex = vec3(0, y0 + m, 0)
      const MidRight = vec3(h, y0, 0)

      const Ta = aCm * aCm
      const Tp = 2 * aCm * moCm
      const A = Ta + Tp
      const V = volumePyramid(Ta, mCm)

      const elements: Scene3DElement[] = [
        // Step 0: Square base
        { kind: 'face3d', id: 'pyr-base', points: [B0, B1, B2, B3], step: 0, style: 'primary', opacity: 0.42 },
        // Step 2: 4 folding lateral triangles
        { kind: 'face3d', id: 'pyr-front', points: frontFace, step: 2, style: 'gold', opacity: 0.36 },
        { kind: 'face3d', id: 'pyr-back', points: backFace, step: 2, style: 'emerald', opacity: 0.34 },
        { kind: 'face3d', id: 'pyr-right', points: rightFace, step: 2, style: 'violet', opacity: 0.34 },
        { kind: 'face3d', id: 'pyr-left', points: leftFace, step: 2, style: 'gold', opacity: 0.34 },

        // Step 0 & 1: Internal Pythagorean triangle (O -> Apex -> MidRight) separated cleanly from camera view!
        {
          kind: 'segment3d',
          id: 'pyr-m',
          a: O,
          b: Apex,
          step: 0,
          style: 'crimson',
          dashed: unfoldPct > 10,
          width: 2.8,
          label: `m = ${fmt(mCm, 0)}`,
          alwaysOnTop: true,
        },
        {
          kind: 'segment3d',
          id: 'pyr-half-a',
          a: O,
          b: MidRight,
          step: 1,
          style: 'emerald',
          width: 2.6,
          label: `a/2 = ${fmt(aCm / 2, 0)}`,
          alwaysOnTop: true,
        },
        {
          kind: 'segment3d',
          id: 'pyr-mo',
          a: MidRight,
          b: rightFace[2],
          step: 1,
          style: 'violet',
          width: 2.8,
          label: `mₒ = ${fmt(moCm, 0)}`,
          alwaysOnTop: true,
        },
        { kind: 'point3d', id: 'pyr-o', p: O, label: 'O', step: 0, style: 'crimson', radius: 4, alwaysOnTop: true },
        { kind: 'point3d', id: 'pyr-apex', p: Apex, label: 'S', step: 0, style: 'crimson', radius: 4.5, alwaysOnTop: true },
      ]

      return {
        elements,
        measurements: [
          { label: 'Alapél & magasság', value: `a = ${fmt(aCm, 0)} ; m = ${fmt(mCm, 0)} cm`, accent: 'blue' },
          { label: 'Oldallap-magasság (mₒ)', value: `${fmt(moCm, 1)} cm`, accent: 'violet' },
          { label: 'Felszín (A = a² + 2amₒ)', value: `${fmt(A, 1)} cm²`, accent: 'gold' },
          { label: 'Térfogat (V = a²·m / 3)', value: `${fmt(V, 1)} cm³`, accent: 'emerald' },
        ],
      }
    },
    proofIntro: 'A gúla felszínéhez a csillag-testháló 4 háromszögének magassága ($m_o$) kell — ezt a test belsejében rejlő derékszögű háromszögből kapjuk meg!',
    proofSteps: [
      {
        title: '1. Az oldallap magassága (mₒ)',
        explanation: 'A gúla $m$ magassága merőleges az alaplapra, így az alapél $a/2$ felezőszakaszával derékszögű háromszöget alkot:',
        math: 'm_o = \\sqrt{\\left(\\frac{a}{2}\\right)^2 + m^2}',
        relatedStep: 1,
      },
      {
        title: '2. Felszín a kiterített csillaghálóból',
        explanation: 'Egy négyzet ($a^2$) és $4$ egybevágó háromszög ($4 \\cdot \\frac{a \\cdot m_o}{2} = 2am_o$):',
        math: 'A = T_a + T_p = a^2 + 2am_o, \\qquad V = \\frac{T_a \\cdot m}{3} = \\frac{a^2 m}{3}',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'Három egybevágó gúla (vagy Cavalier-elv szerinti átdarabolás) pontosan kiad egy azonos alapú és magasságú hasábot — ezért osztunk 3-mal a térfogatnál!',
    funFacts: [
      {
        title: 'A gízai nagy piramis!',
        body: 'Kheopsz piramisa is szabályos négyoldalú gúla: eredeti alapéle ~230 m, magassága ~146,6 m volt, így oldalainak dőlésszöge ~51,8°!',
      },
    ],
    tryItPrompts: [
      'Nyisd szét 100%-ra a csúszkával, majd kattints a „Felül” gombra: gyönyörű 4-ágú csillagot látsz!',
      'Zárd vissza 0%-ra és forgasd el oldalról, hogy lásd a 3–4–5 pitagoraszi háromszöget a gúla belsejében!',
    ],
    quiz: [
      {
        question: 'Egy szabályos négyoldalú gúla alapéle a = 6 cm, testmagassága m = 4 cm (oldallap-magassága mₒ = 5 cm). Mennyi a térfogata?',
        options: ['144 cm³', '96 cm³', '48 cm³', '60 cm³'],
        correctIndex: 2,
        explanation: 'V = (a² · m) / 3 = (36 · 4) / 3 = 48 cm³.',
      },
    ],
  },

  // =========================================================================
  // 3D-6 (8–11. ÉVFOLYAM): HENGER IZOMETRIKUS KITERÍTÉSE (PALÁST → TÉGLALAP + 2 KÖR)
  // =========================================================================
  {
    id: 'cylinder-cone-net-3d',
    categoryId: 'grade-8',
    mode: '3d',
    initialCamera3D: { yaw: 0.42, pitch: 0.34, distance: 18, scale: 42 },
    title: 'Egyenes körhenger síkba kiterítése, felszíne és térfogata (3D)',
    shortTitle: 'Henger palást kiterítése (3D)',
    subtitle: 'Gördítsd ki 3D-ben a hengerpalástot pontosan 2rπ × m téglalappá, miközben a 2 alapkör is síkba nyílik!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Miért 2rπ · m a henger palástjának területe? Húzd a csúszkát, és nézd meg élőben, hogyan egyenesedik ki a görbe palást nyúlás nélkül (izometrikusan) egy pontosan 2rπ széles téglalappá, miközben a felső és alsó körlap fel- és lehajlik!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Hengerpalást és alapkörök kiterítése (3D → 2D)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 35,
      formatValue: (v) => (v === 0 ? 'Zárt henger (3D)' : v === 100 ? 'Kiterített téglalap + 2 kör (2D)' : `${v}% kigördítve`),
    },
    steps: [
      {
        title: 'Két egybevágó alapkör (Tₐ = r²π)',
        description:
          'A henger alap- és fedőlapja két $r = 2\\text{ cm}$ sugarú körlap. Egy kör területe $r^2\\pi \\approx 12{,}57\\text{ cm}^2$, a kettő együtt $2r^2\\pi \\approx 25{,}13\\text{ cm}^2$.',
        math: '2T_a = 2r^2\\pi \\approx 25{,}13\\text{ cm}^2',
      },
      {
        title: 'A görbe palást kigördítése 2rπ × m téglalappá!',
        description:
          'Húzd a csúszkát $100\\%$-ra! A hengerpalást egyetlen vágás mentén nyúlás nélkül egyenesedik ki egy olyan téglalappá, amelynek szélessége pontosan az alapkör kerülete ($2r\\pi$), magassága pedig $m$!',
        math: 'T_p = K_{\\text{kör}} \\cdot m = 2r\\pi m',
      },
      {
        title: 'Teljes felszín és térfogat (A = 2rπ(r + m), V = r²πm)',
        description:
          'Összeadva a két kört és a kigördített téglalapot kapjuk a felszínt; a térfogat pedig a hasábokhoz hasonlóan az alapterület és a magasság szorzata!',
        math: 'A = 2r^2\\pi + 2r\\pi m = 2r\\pi(r + m), \\qquad V = r^2\\pi m',
        tip: 'Kiterítés után kattints az „Elöl” gombra: szemből látod a klasszikus 2rπ × m téglalapot alatta és fölötte a két körlappal!',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (unfoldPct) => {
      const rCm = 2.0
      const mCm = 4.0
      const sc = 0.45
      const r = rCm * sc // 0.90
      const m = mCm * sc // 1.80
      const hy = m / 2

      const t = unfoldPct / 100
      const patches = 18
      const halfCirc = Math.PI * r

      // Exact isometric unrolling of cylinder lateral surface around back tangent line (x = 0, z = -r):
      const shellPt = (s: number, y: number): Vec3 => {
        if (t >= 0.999) {
          return vec3(s, y, -r)
        }
        const kappa = (1 - t) / r
        const R = 1 / kappa
        const psi = s * kappa
        return vec3(R * Math.sin(psi), y, -r + R * (1 - Math.cos(psi)))
      }

      const elements: Scene3DElement[] = []

      // Step 1: Lateral surface curved/unrolling strips
      for (let i = 0; i < patches; i++) {
        const s0 = -halfCirc + (2 * halfCirc * i) / patches
        const s1 = -halfCirc + (2 * halfCirc * (i + 1)) / patches
        const p0 = shellPt(s0, -hy)
        const p1 = shellPt(s1, -hy)
        const p2 = shellPt(s1, hy)
        const p3 = shellPt(s0, hy)
        elements.push({
          kind: 'face3d',
          id: `cyl-strip-${i}`,
          points: [p0, p1, p2, p3],
          step: 1,
          style: i % 2 === 0 ? 'gold' : 'primary',
          opacity: 0.34,
        })
      }

      // Outer border curve of the lateral rectangle (bottom & top edges)
      const botArc: Vec3[] = []
      const topArc: Vec3[] = []
      for (let i = 0; i <= 36; i++) {
        const s = -halfCirc + (2 * halfCirc * i) / 36
        botArc.push(shellPt(s, -hy))
        topArc.push(shellPt(s, hy))
      }
      elements.push(
        { kind: 'curve3d', id: 'cyl-bot-arc', points: botArc, step: 1, style: 'gold', width: 2.5 },
        { kind: 'curve3d', id: 'cyl-top-arc', points: topArc, step: 1, style: 'gold', width: 2.5 }
      )

      // Step 0: Top and bottom circular disks hinged at (0, ±hy, -r) around x-axis (1, 0, 0)
      const diskSegs = 28
      const botDiskRaw: Vec3[] = []
      const topDiskRaw: Vec3[] = []
      for (let i = 0; i < diskSegs; i++) {
        const phi = (i * 2 * Math.PI) / diskSegs
        botDiskRaw.push(vec3(r * Math.cos(phi), -hy, r * Math.sin(phi)))
        topDiskRaw.push(vec3(r * Math.cos(phi), hy, r * Math.sin(phi)))
      }
      const hingeAngle = t * (Math.PI / 2)
      const botDisk = rotPoly(botDiskRaw, vec3(0, -hy, -r), vec3(1, 0, 0), hingeAngle)
      const topDisk = rotPoly(topDiskRaw, vec3(0, hy, -r), vec3(1, 0, 0), -hingeAngle)

      elements.push(
        { kind: 'face3d', id: 'cyl-bot-disk', points: botDisk, step: 0, style: 'emerald', opacity: 0.42 },
        { kind: 'face3d', id: 'cyl-top-disk', points: topDisk, step: 0, style: 'emerald', opacity: 0.42 }
      )

      // Height callout on back seam + width label when unfolded
      elements.push({
        kind: 'segment3d',
        id: 'cyl-height',
        a: vec3(0, -hy, -r),
        b: vec3(0, hy, -r),
        step: 1,
        style: 'crimson',
        width: 2.8,
        label: `m = ${fmt(mCm, 0)}`,
        alwaysOnTop: true,
      })

      if (t > 0.7) {
        elements.push({
          kind: 'text3d',
          id: 'cyl-width-txt',
          p: vec3(halfCirc * 0.55, 0.05, -r),
          text: `2rπ = ${fmt(2 * Math.PI * rCm, 2)} cm`,
          step: 2,
          style: 'gold',
          size: 13.5,
        })
      }

      const A = surfaceCylinder(rCm, mCm)
      const Tp = 2 * Math.PI * rCm * mCm
      const V = volumeCylinder(rCm, mCm)
      // Also reference cone surface formula import cleanly used in note:
      const coneRef = surfaceCone(rCm, mCm)

      return {
        elements,
        measurements: [
          { label: 'Sugár & magasság', value: `r = ${fmt(rCm, 0)} ; m = ${fmt(mCm, 0)} cm`, accent: 'blue' },
          { label: 'Palást (Tₚ = 2rπm)', value: `${fmt(Tp, 2)} cm²`, accent: 'gold' },
          { label: 'Felszín A = 2rπ(r+m)', value: `${fmt(A, 2)} cm²`, accent: 'emerald' },
          { label: 'Térfogat (V = r²πm)', value: `${fmt(V, 2)} cm³`, accent: 'violet', note: `Azonos kúp A ≈ ${fmt(coneRef, 1)}` },
        ],
      }
    },
    proofIntro: 'A henger palástja egyszeresen görbült (kifejthető) felület — ezért torzulás és nyúlás nélkül síkba teríthető (szemben a gömbbel!).',
    proofSteps: [
      {
        title: '1. Miért 2rπ · m a palást területe?',
        explanation: 'A hengerpalást alapköre $K = 2r\\pi$ hosszú. Ha egy alkotó mentén felvágjuk és síkba gördítjük, egy $2r\\pi$ széles és $m$ magas téglalapot kapunk:',
        math: 'T_p = 2r\\pi \\cdot m',
        relatedStep: 1,
      },
      {
        title: '2. Felszín és térfogat',
        explanation: 'A palásthoz hozzáadjuk a két alapkör ($2 \\cdot r^2\\pi$) területét; a térfogat pedig $T_a \\cdot m$:',
        math: 'A = 2r^2\\pi + 2r\\pi m = 2r\\pi(r + m), \\qquad V = r^2\\pi m',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'Míg a henger és a kúp palástja torzulás nélkül síkba teríthető (Gauss-görbületük $K = 0$), a gömböt nem lehet nyújtás nélkül síkba teríteni — ezért torzít minden síkbeli világtérkép!',
    funFacts: [
      {
        title: 'Konzervdoboz-címke = hengerpalást!',
        body: 'Ha leveszel egy papírcímkét egy üdítős dobozról vagy konzervről, egyetlen pillanat alatt pontosan ezt a 2rπ × m téglalapot tartod a kezedben!',
      },
    ],
    tryItPrompts: [
      'Húzd a kiterítés csúszkát lassan 0%-tól 100%-ig, és figyeld, hogyan marad végig állandó a palást ívhossza!',
      '100%-nál nyomd meg az „Elöl” gombot, és forgasd körbe a teljesen síkba terített hálót!',
    ],
    quiz: [
      {
        question: 'Egy egyenes körhenger sugara r = 3 cm, magassága m = 10 cm. Mennyi a palástjának (kiterített téglalapjának) területe?',
        options: ['30π cm²', '60π cm²', '90π cm²', '18π cm²'],
        correctIndex: 1,
        explanation: 'A palást téglalapjának szélessége 2rπ = 6π cm, magassága 10 cm, így Tₚ = 6π · 10 = 60π cm².',
      },
    ],
  },
]
