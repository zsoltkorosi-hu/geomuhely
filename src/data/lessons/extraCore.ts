import {
  add,
  angleBetweenDeg,
  angleOf,
  circleCircleIntersect,
  clampPoint,
  dist,
  fmt,
  norm,
  projectPointToLine,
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

export const EXTRA_CORE_LESSONS: Lesson[] = [
  // =========================================================================
  // 4.3 SZÖGFELEZŐ SZERKESZTÉSE
  // =========================================================================
  {
    id: 'angle-bisector',
    categoryId: 'constructions',
    title: 'Szögfelező szerkesztése körzővel és vonalzóval',
    shortTitle: 'Szögfelező szerkesztése',
    subtitle: 'Egy tetszőleges szög pontos megfelezése három körívvel, és a szögfelező távolságtulajdonsága',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Mozgasd a szög két szárát, és kövesd lépésről lépésre, hogyan metszi ki két azonos sugarú körív a szögfelezőt — amelynek minden pontja egyenlő távolságra van a két szögszártól!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 120, y: 275 },
      A: { x: 525, y: 80 },
      B: { x: 575, y: 345 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A pontot a felső szögszár irányának megváltoztatásához!',
        constrain: (p, pts) => clampPoint(p, pts.O.x + 120, 645, 50, pts.O.y - 25),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot az alsó szögszár mozgatásához!',
        constrain: (p, pts) => clampPoint(p, pts.O.x + 120, 645, pts.O.y + 15, 385),
      },
    ],
    steps: [
      {
        title: 'Adott az AOB szög',
        description:
          'Induljunk ki egy tetszőleges $\\angle AOB$ szögből! Célunk, hogy szögmérő nélkül, pusztán körzővel és vonalzóval pontosan két egyenlő részre osszuk.',
        math: '\\alpha = \\angle AOB',
      },
      {
        title: 'Első körív az O csúcsból (P és Q pontok)',
        description:
          'A körzőt az $O$ csúcsba szúrjuk, és tetszőleges $r_1$ sugárral körívet húzunk, amely a két szögszárat a $P$ és $Q$ pontban metszi. Így $OP = OQ = r_1$.',
        math: 'OP = OQ = r_1',
      },
      {
        title: 'Két azonos sugarú körív P-ből és Q-ból (R pont)',
        description:
          'Ezután a $P$ és $Q$ pontokból ugyanazzal az $r_2$ körzőnyílással két újabb körívet húzunk. A két ív metszéspontja legyen $R$! Ekkor $PR = QR = r_2$.',
        math: 'PR = QR = r_2',
      },
      {
        title: 'Az OR szögfelező és a távolságtulajdonság',
        description:
          'Összekötjük $O$-t $R$-rel! Az $OPR$ és $OQR$ háromszögek mindhárom oldala megegyezik, ezért egybevágóak — így $\\angle AOR = \\angle BOR = \\frac{\\alpha}{2}$. Ráadásul $R$ egyenlő távolságra van a két szögszártól ($d_1 = d_2$)!',
        math: '\\angle AOR = \\angle BOR = \\frac{\\alpha}{2}, \\qquad d_1 = d_2',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const A = pts.A
      const B = pts.B
      const uA = norm(sub(A, O))
      const uB = norm(sub(B, O))

      const r1 = 155
      const P = add(O, scale(uA, r1))
      const Q = add(O, scale(uB, r1))

      const pq = dist(P, Q)
      const r2 = Math.max(pq * 0.72, 95)
      const inter = circleCircleIntersect(P, r2, Q, r2)

      // Pick the intersection further from O (inside the angle)
      const bisDir = norm(add(uA, uB))
      let R = add(O, scale(bisDir, r1 + 95))
      if (inter) {
        R = dist(inter[0], O) >= dist(inter[1], O) ? inter[0] : inter[1]
      }

      const footA = projectPointToLine(R, O, A)
      const footB = projectPointToLine(R, O, B)

      const fullAngle = angleBetweenDeg(O, A, B)
      const half1 = angleBetweenDeg(O, A, R)
      const half2 = angleBetweenDeg(O, R, B)
      const d1 = dist(R, footA)
      const d2 = dist(R, footB)
      const unitScale = 10 / 350

      const aOP = angleOf(O, P)
      const aOQ = angleOf(O, Q)

      const elements: SceneElement[] = [
        // Step 0: Angle arms OA, OB
        {
          kind: 'line',
          id: 'ray-OA',
          a: O,
          b: A,
          ray: true,
          step: 0,
          style: 'primary',
          width: 2.5,
        },
        {
          kind: 'line',
          id: 'ray-OB',
          a: O,
          b: B,
          ray: true,
          step: 0,
          style: 'primary',
          width: 2.5,
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: -18, y: 4 },
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: 14, y: -16 },
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 14, y: 16 },
          style: 'crimson',
          draggableId: 'B',
        },

        // Step 1: Arc from O -> P, Q
        {
          kind: 'arc',
          id: 'arc-O-PQ',
          center: O,
          r: r1,
          startAngle: aOP,
          endAngle: aOQ,
          ccw: shortSweep(aOP, aOQ),
          step: 1,
          style: 'construction',
          width: 2,
        },
        {
          kind: 'segment',
          id: 'seg-OP-tick',
          a: O,
          b: P,
          step: 1,
          style: 'primary',
          width: 2.6,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'seg-OQ-tick',
          a: O,
          b: Q,
          step: 1,
          style: 'primary',
          width: 2.6,
          ticks: 1,
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 1,
          label: 'P',
          labelOffset: { x: -10, y: -16 },
          style: 'violet',
          radius: 5.5,
        },
        {
          kind: 'point',
          id: 'pt-Q',
          p: Q,
          step: 1,
          label: 'Q',
          labelOffset: { x: -10, y: 18 },
          style: 'violet',
          radius: 5.5,
        },

        // Step 2: Equal arcs from P and Q -> R
        {
          kind: 'arc',
          id: 'arc-P-R',
          center: P,
          r: r2,
          startAngle: angleOf(P, R) - 0.55,
          endAngle: angleOf(P, R) + 0.55,
          ccw: false,
          step: 2,
          style: 'construction',
          width: 1.9,
        },
        {
          kind: 'arc',
          id: 'arc-Q-R',
          center: Q,
          r: r2,
          startAngle: angleOf(Q, R) - 0.55,
          endAngle: angleOf(Q, R) + 0.55,
          ccw: false,
          step: 2,
          style: 'construction',
          width: 1.9,
        },
        {
          kind: 'segment',
          id: 'seg-PR',
          a: P,
          b: R,
          step: 2,
          style: 'violet',
          dashed: true,
          width: 1.8,
          ticks: 2,
        },
        {
          kind: 'segment',
          id: 'seg-QR',
          a: Q,
          b: R,
          step: 2,
          style: 'violet',
          dashed: true,
          width: 1.8,
          ticks: 2,
        },
        {
          kind: 'point',
          id: 'pt-R',
          p: R,
          step: 2,
          label: 'R',
          labelOffset: { x: 16, y: -14 },
          style: 'gold',
          radius: 6,
        },

        // Step 3: Bisector ray OR + equal half angles + perpendicular distances d1, d2
        {
          kind: 'line',
          id: 'ray-OR',
          a: O,
          b: R,
          ray: true,
          step: 3,
          style: 'gold',
          width: 3,
        },
        {
          kind: 'angleArc',
          id: 'ang-half1',
          vertex: O,
          p1: A,
          p2: R,
          r: 58,
          step: 3,
          label: `${fmt(half1, 1)}°`,
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-half2',
          vertex: O,
          p1: R,
          p2: B,
          r: 72,
          step: 3,
          label: `${fmt(half2, 1)}°`,
          style: 'emerald',
        },
        {
          kind: 'segment',
          id: 'seg-d1',
          a: R,
          b: footA,
          step: 3,
          style: 'emerald',
          dashed: true,
          width: 2,
          label: `d₁`,
          labelOffset: { x: -16, y: 0 },
        },
        {
          kind: 'segment',
          id: 'seg-d2',
          a: R,
          b: footB,
          step: 3,
          style: 'emerald',
          dashed: true,
          width: 2,
          label: `d₂`,
          labelOffset: { x: -16, y: 0 },
        },
        {
          kind: 'rightAngle',
          id: 'ra-footA',
          vertex: footA,
          p1: O,
          p2: R,
          size: 11,
          step: 3,
          style: 'crimson',
        },
        {
          kind: 'rightAngle',
          id: 'ra-footB',
          vertex: footB,
          p1: O,
          p2: R,
          size: 11,
          step: 3,
          style: 'crimson',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Teljes szög (∠AOB)', value: `${fmt(fullAngle, 1)}°`, accent: 'blue' },
          { label: 'Felső fél (∠AOR)', value: `${fmt(half1, 1)}°`, accent: 'gold' },
          { label: 'Alsó fél (∠BOR)', value: `${fmt(half2, 1)}°`, accent: 'emerald', note: '= ∠AOR' },
          { label: 'd₁ távolság', value: fmt(d1 * unitScale), accent: 'emerald' },
          { label: 'd₂ távolság', value: fmt(d2 * unitScale), accent: 'emerald', note: '= d₁' },
        ],
      }
    },
    proofIntro:
      'A szögfelezés bizonyítása a háromszögek legegyszerűbb egybevágósági alapesetén (három oldal egyenlősége: O–O–O) alapul.',
    proofSteps: [
      {
        title: '1. Két háromszög, három egyenlő oldalpár',
        explanation:
          'Hasonlítsuk össze az $OPR$ és az $OQR$ háromszöget! Az első körív miatt $OP = OQ = r_1$, a második két körív miatt $PR = QR = r_2$, az $OR$ oldal pedig közös:',
        math: 'OP = OQ, \\qquad PR = QR, \\qquad OR = OR',
        relatedStep: 2,
      },
      {
        title: '2. Egybevágóságból következik a szögfelezés',
        explanation:
          'Mivel mindhárom oldaluk egyenlő, a két háromszög egybevágó ($\\triangle OPR \\cong \\triangle OQR$). Ezért a megfelelő szögeik is egyenlők:',
        math: '\\angle POR = \\angle QOR = \\frac{\\angle AOB}{2}',
        relatedStep: 3,
      },
      {
        title: '3. Miért egyenlő d₁ és d₂?',
        explanation:
          'Az $R$ pontból a szögszárakra bocsátott merőlegesek két derékszögű háromszöget alkotnak, amelyek átfogója közös ($OR$) és az $O$-nál lévő hegyesszögük megegyezik — tehát egybevágóak, ezért $d_1 = d_2$!',
        math: 'd_1 = OR \\cdot \\sin\\left(\\frac{\\alpha}{2}\\right) = d_2',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'A szögfelező minden pontja pontosan egyenlő távolságra van a szög két szárától — ez a kulcsa a háromszög beírt körének is!',
    funFacts: [
      {
        title: 'Szögharmadolás: miért lehetetlen körzővel?',
        body: 'Míg bármely szöget 3 körívvel el tudunk felezni, egy tetszőleges szög pontos harmadolása (pl. 60°-ból 20° szerkesztése) klasszikus körzővel és vonalzóval bizonyítottan lehetetlen — ezt Pierre Wantzel igazolta 1837-ben!',
      },
    ],
    tryItPrompts: [
      'Nyisd szét a szöget tompaszöggé az A és B pontok mozgatásával! Továbbra is egyenlő marad d₁ és d₂?',
    ],
    quiz: [
      {
        question: 'Melyik háromszög-egybevágósági alapeset bizonyítja a szögfelező szerkesztését?',
        options: [
          'Három oldal egyenlősége (O–O–O)',
          'Három szög egyenlősége (Sz–Sz–Sz)',
          'Két oldal és a kisebbikkel szemközti szög',
          'A Thalész-tétel',
        ],
        correctIndex: 0,
        explanation: 'Az OPR és OQR háromszögben OP = OQ, PR = QR és OR közös, tehát a három oldaluk megegyezik (O–O–O).',
      },
    ],
  },

  // =========================================================================
  // 2.4 HÁROMSZÖG BEÍRT KÖRE ÉS A T = r · s KÉPLET
  // =========================================================================
  {
    id: 'incircle',
    categoryId: 'triangles',
    title: 'A háromszög beírt köre (és a T = r · s képlet)',
    shortTitle: 'Beírt kör (I középpont)',
    subtitle: 'A három belső szögfelező mindig egy pontban metszi egymást: ez a beírt kör középpontja!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd bármilyen alakúra a háromszöget! A beírt kör középpontja mindig belül marad, mindhárom oldalt pontosan érinti, és három rész-háromszögre bontva azonnal megadja a híres T = r · s területképletet.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 145, y: 350 },
      B: { x: 565, y: 350 },
      C: { x: 295, y: 78 },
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
          'Veszünk egy tetszőleges $ABC$ háromszöget (oldalai $a, b, c$). Keressük azt a kört, amely a háromszög belsejében mindhárom oldalt belülről érinti!',
        math: 's = \\frac{a + b + c}{2} \\;\\text{(félkerület)}',
      },
      {
        title: 'Két szögfelező metszéspontja (I pont)',
        description:
          'Megszerkesztjük az $A$ és $B$ csúcsok belső szögfelezőjét — metszéspontjuk legyen $I$. Mivel $I$ rajta van az $A$ szögfelezőjén, egyenlő távol van $AB$-től és $AC$-től; a $B$ szögfelezője miatt pedig $AB$-től és $BC$-től is!',
        math: 'd(I, AB) = d(I, AC) = d(I, BC) = r',
      },
      {
        title: 'A harmadik szögfelező is átmegy I-n!',
        description:
          'Mivel $I$ egyenlő távolságra van az $AC$ és $BC$ oldalaktól is, szükségszerűen rajta van a $C$ szögfelezőjén! Így mindhárom belső szögfelező egyetlen $I$ pontban találkozik.',
      },
      {
        title: 'Az érintési pontok és a beírt kör (T = r · s)',
        description:
          'Az $I$ pontból merőlegeseket bocsátunk a három oldalra ($T_a, T_b, T_c$). Mindhárom szakasz hossza azonos $r$ sugár! Az $I$ középpontú, $r$ sugarú kör mindhárom oldalt pontosan érinti.',
        math: 'T_{\\triangle ABC} = \\frac{ar}{2} + \\frac{br}{2} + \\frac{cr}{2} = r \\cdot \\frac{a+b+c}{2} = r \\cdot s',
        tip: 'Figyeld meg a mérési sávban, hogy a háromszög területe mindig hajszálpontosan megegyezik az r · s szorzattal!',
      },
    ],
    buildScene: (pts) => {
      const { A, B, C } = pts
      const a = dist(B, C)
      const b = dist(A, C)
      const c = dist(A, B)
      const perim = a + b + c
      // Incenter weighted by opposite side lengths:
      const I: Vec2 =
        perim > 1e-4
          ? {
              x: (a * A.x + b * B.x + c * C.x) / perim,
              y: (a * A.y + b * B.y + c * C.y) / perim,
            }
          : { x: 350, y: 220 }

      const Ta = projectPointToLine(I, B, C)
      const Tb = projectPointToLine(I, A, C)
      const Tc = projectPointToLine(I, A, B)
      const r = dist(I, Tc)

      const unitScale = 10 / 420
      const aU = a * unitScale
      const bU = b * unitScale
      const cU = c * unitScale
      const sU = (aU + bU + cU) / 2
      const rU = r * unitScale
      const areaU = rU * sU

      const elements: SceneElement[] = [
        // Step 0: Triangle ABC
        {
          kind: 'polygon',
          id: 'tri-inc',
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

        // Step 1: Bisectors from A and B meeting at I
        {
          kind: 'segment',
          id: 'bis-A',
          a: A,
          b: I,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 1.9,
        },
        {
          kind: 'segment',
          id: 'bis-B',
          a: B,
          b: I,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 1.9,
        },
        {
          kind: 'point',
          id: 'pt-I',
          p: I,
          step: 1,
          label: 'I',
          labelOffset: { x: 14, y: -12 },
          style: 'gold',
          radius: 6,
        },

        // Step 2: Third bisector from C
        {
          kind: 'segment',
          id: 'bis-C',
          a: C,
          b: I,
          step: 2,
          style: 'violet',
          dashed: true,
          width: 1.9,
        },

        // Step 3: Incircle + 3 radii to tangency points + right angles
        {
          kind: 'circle',
          id: 'circ-in',
          center: I,
          r,
          step: 3,
          style: 'emerald',
          width: 2.8,
          fill: 'rgba(5, 150, 105, 0.14)',
        },
        {
          kind: 'segment',
          id: 'rad-Ta',
          a: I,
          b: Ta,
          step: 3,
          style: 'gold',
          width: 2.1,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'rad-Tb',
          a: I,
          b: Tb,
          step: 3,
          style: 'gold',
          width: 2.1,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'rad-Tc',
          a: I,
          b: Tc,
          step: 3,
          style: 'gold',
          width: 2.1,
          ticks: 1,
          label: `r = ${fmt(rU)}`,
          labelOffset: { x: 30, y: 0 },
        },
        {
          kind: 'rightAngle',
          id: 'ra-Tc',
          vertex: Tc,
          p1: A,
          p2: I,
          size: 11,
          step: 3,
          style: 'crimson',
        },
        {
          kind: 'rightAngle',
          id: 'ra-Ta',
          vertex: Ta,
          p1: B,
          p2: I,
          size: 11,
          step: 3,
          style: 'crimson',
        },
        {
          kind: 'rightAngle',
          id: 'ra-Tb',
          vertex: Tb,
          p1: A,
          p2: I,
          size: 11,
          step: 3,
          style: 'crimson',
        },
        { kind: 'point', id: 'pt-Ta', p: Ta, step: 3, style: 'emerald', radius: 4.5 },
        { kind: 'point', id: 'pt-Tb', p: Tb, step: 3, style: 'emerald', radius: 4.5 },
        { kind: 'point', id: 'pt-Tc', p: Tc, step: 3, style: 'emerald', radius: 4.5 },
      ]

      return {
        elements,
        measurements: [
          { label: 'Beírt kör sugara (r)', value: fmt(rU), accent: 'emerald' },
          { label: 'Félkerület (s)', value: fmt(sU), accent: 'blue' },
          { label: 'Terület (T = r · s)', value: fmt(areaU), accent: 'gold' },
        ],
      }
    },
    proofIntro:
      'A bizonyítás két dologra ad elegáns választ: miért létezik minden háromszögben beírt kör, és miért éppen $r \\cdot s$ a területe!',
    proofSteps: [
      {
        title: '1. Miért találkozik a három szögfelező egy pontban?',
        explanation:
          'Az $A$ és $B$ szögfelezőjének $I$ metszéspontja a szögfelező távolságtulajdonsága miatt egyenlő távol van $AB$-től és $AC$-től, illetve $AB$-től és $BC$-től. Tranzitivitással $AC$-től és $BC$-től is egyenlő távol van, így rajta van a $C$ szögfelezőjén is!',
        math: 'IT_c = IT_b \\;\\text{ és }\\; IT_c = IT_a \\;\\Longrightarrow\\; IT_a = IT_b = IT_c = r',
        relatedStep: 2,
      },
      {
        title: '2. Három rész-háromszög összege: T = r · s',
        explanation:
          'Az $I$ pontot a csúcsokkal összekötve három háromszöget kapunk ($IAB$, $IBC$, $ICA$), amelyek magassága egyaránt $r$, alapjai pedig $c, a, b$:',
        math: 'T = \\frac{a \\cdot r}{2} + \\frac{b \\cdot r}{2} + \\frac{c \\cdot r}{2} = r \\cdot \\frac{a + b + c}{2} = r \\cdot s',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Minden háromszögnek pontosan egy beírt köre van, amelynek középpontja a háromszög belsejében található, sugara pedig $r = \\frac{T}{s}$.',
    funFacts: [
      {
        title: 'A legnagyobb kör, amely elfér egy háromszögben',
        body: 'Ha egy háromszög alakú fémlemezből a lehető legnagyobb kerek korongot szeretnéd kivágni, pontosan a beírt kört kell megszerkesztened!',
      },
    ],
    tryItPrompts: [
      'Formálj nagyon lapos, tompaszögű háromszöget! A köré írt kör középpontjával (O) ellentétben kikerülhet-e valaha az I pont a háromszögből?',
    ],
    quiz: [
      {
        question: 'Egy háromszög oldalai 6 cm, 8 cm és 10 cm (területe 24 cm²). Mekkora a beírt körének r sugara?',
        options: ['1 cm', '2 cm', '3 cm', '4 cm'],
        correctIndex: 1,
        explanation: 'A félkerület s = (6 + 8 + 10) / 2 = 12 cm. Mivel T = r · s, ezért r = T / s = 24 / 12 = 2 cm.',
      },
    ],
  },
]
