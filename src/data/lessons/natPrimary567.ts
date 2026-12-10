import {
  add,
  angleBetweenDeg,
  circleCircleIntersect,
  clamp,
  clampPoint,
  dist,
  fmt,
  mid,
  norm,
  projectPointToLine,
  rotate,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

function reflectOverLine(p: Vec2, a: Vec2, b: Vec2): Vec2 {
  const foot = projectPointToLine(p, a, b)
  return add(foot, sub(foot, p))
}

export const NAT_PRIMARY_567_LESSONS: Lesson[] = [
  // =========================================================================
  // 5–6. ÉVFOLYAM: SZÖGPÁROK ÉS PÁRHUZAMOS EGYENESEK SZÖGEI
  // =========================================================================
  {
    id: 'angle-pairs',
    categoryId: 'grade-5-6',
    title: 'Szögpárok és párhuzamos egyenesek szögei',
    shortTitle: 'Szögpárok & párhuzamosok',
    subtitle: 'Csúcsszögek, mellékszögek, egyállású szögek és váltószögek élő szelővel',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Forgasd el a szelőegyenest a P pont húzásával! Azonnal látni fogod, hogy a 8 keletkező szög valójában csak kétféle érték (α és β), amelyek összege mindig 180°.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      P: { x: 430, y: 80 },
      Q: { x: 270, y: 350 },
    },
    controlPoints: [
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd balra-jobbra a P pontot a szelő dőlésszögének megváltoztatásához!',
        constrain: (p) => clampPoint(p, 150, 560, 50, 115),
      },
      {
        id: 'Q',
        label: 'Q',
        hint: 'Húzd a Q pontot a szelő alsó irányának módosításához!',
        constrain: (p) => clampPoint(p, 140, 550, 325, 385),
      },
    ],
    steps: [
      {
        title: 'Két párhuzamos egyenes (e ∥ f) és egy metsző szelő (s)',
        description:
          'Veszünk két párhuzamos egyenest ($e \\parallel f$), és elmetsszük őket egy harmadik $s$ szelőegyenessel. A két metszéspontnál ($M_1$ és $M_2$) összesen $8$ szög jön létre!',
        math: 'e \\parallel f',
      },
      {
        title: 'Mellékszögek (α + β = 180°) és csúcsszögek',
        description:
          'Az $M_1$ metszéspontnál a két egymás melletti szög egy egyenesszöget alkot ($\\alpha + \\beta = 180^\\circ$), a szemközti **csúcsszögek** pedig mindig egyenlők!',
        math: '\\alpha + \\beta = 180^\\circ',
      },
      {
        title: 'Egyállású szögek és váltószögek egyenlősége',
        description:
          'Mivel $e \\parallel f$, a felső és alsó metszéspont eltolással átvihető egymásba! Ezért az **egyállású szögek** (azonos irányba néző arany szögek) és a **váltószögek** (szelő két oldalán lévő arany szögek) pontosan egyenlők!',
        math: '\\alpha_1 = \\alpha_2 = \\alpha_3 = \\alpha_4',
      },
    ],
    buildScene: (pts) => {
      const y1 = 155
      const y2 = 285
      const P = pts.P
      const Q = pts.Q

      // Intersections of line PQ with y = y1 and y = y2
      const intersectY = (y: number): Vec2 => {
        const dy = Q.y - P.y
        if (Math.abs(dy) < 1e-4) return { x: 350, y }
        const t = (y - P.y) / dy
        return { x: P.x + t * (Q.x - P.x), y }
      }

      const M1 = intersectY(y1)
      const M2 = intersectY(y2)
      const eL: Vec2 = { x: 70, y: y1 }
      const eR: Vec2 = { x: 630, y: y1 }
      const fL: Vec2 = { x: 70, y: y2 }
      const fR: Vec2 = { x: 630, y: y2 }

      // Compute angle between eR (right ray) and P (up-transversal) at M1
      const alpha = angleBetweenDeg(M1, eR, P)
      const beta = 180 - alpha

      const elements: SceneElement[] = [
        // Step 0: Parallel lines e, f and transversal s
        { kind: 'segment', id: 'line-e', a: eL, b: eR, step: 0, style: 'primary', width: 2.5 },
        { kind: 'segment', id: 'line-f', a: fL, b: fR, step: 0, style: 'primary', width: 2.5 },
        { kind: 'text', id: 'lbl-e', p: { x: 85, y: y1 - 16 }, text: 'e', step: 0, style: 'primary', size: 15, italic: true },
        { kind: 'text', id: 'lbl-f', p: { x: 85, y: y2 - 16 }, text: 'f (e ∥ f)', step: 0, style: 'primary', size: 14, italic: true },
        { kind: 'line', id: 'line-s', a: P, b: Q, step: 0, style: 'violet', width: 2.3 },
        { kind: 'point', id: 'pt-P', p: P, step: 0, label: 'P', labelOffset: { x: 16, y: 0 }, style: 'crimson', draggableId: 'P' },
        { kind: 'point', id: 'pt-Q', p: Q, step: 0, label: 'Q', labelOffset: { x: 16, y: 0 }, style: 'crimson', draggableId: 'Q' },
        { kind: 'point', id: 'pt-M1', p: M1, step: 0, style: 'primary', radius: 4.5 },
        { kind: 'point', id: 'pt-M2', p: M2, step: 0, style: 'primary', radius: 4.5 },

        // Step 1: Angles at M1 (supplementary + vertically opposite)
        { kind: 'angleArc', id: 'ang-m1-a1', vertex: M1, p1: eR, p2: P, r: 34, step: 1, label: 'α', style: 'gold' },
        { kind: 'angleArc', id: 'ang-m1-b1', vertex: M1, p1: P, p2: eL, r: 30, step: 1, label: 'β', style: 'emerald' },
        { kind: 'angleArc', id: 'ang-m1-a2', vertex: M1, p1: eL, p2: M2, r: 34, step: 1, label: 'α', style: 'gold' },

        // Step 2: Corresponding and alternate interior angles at M2
        { kind: 'angleArc', id: 'ang-m2-a1', vertex: M2, p1: fR, p2: M1, r: 34, step: 2, label: 'α', style: 'gold' },
        { kind: 'angleArc', id: 'ang-m2-b1', vertex: M2, p1: M1, p2: fL, r: 30, step: 2, label: 'β', style: 'emerald' },
        { kind: 'angleArc', id: 'ang-m2-a2', vertex: M2, p1: fL, p2: Q, r: 34, step: 2, label: 'α', style: 'gold' },
      ]

      return {
        elements,
        measurements: [
          { label: 'α (egyállású & váltó)', value: `${fmt(alpha, 1)}°`, accent: 'gold' },
          { label: 'β (mellékszög)', value: `${fmt(beta, 1)}°`, accent: 'emerald' },
          { label: 'α + β összeg', value: '180,0°', accent: 'violet', note: 'Mindig egyenesszög!' },
        ],
      }
    },
    proofIntro:
      'Miért csak kétféle szög keletkezik, ha két párhuzamos egyenest elmetszünk egy harmadikkal?',
    proofSteps: [
      {
        title: '1. Mellékszögek és csúcsszögek egy csomópontban',
        explanation:
          'Egy metszéspontnál két szomszédos szög egy egyenesszöget ad ki ($\\alpha + \\beta = 180^\\circ$). Így a két szemközti csúcsszög mindegyike $180^\\circ - \\beta = \\alpha$, tehát egyenlők.',
        math: '\\alpha + \\beta = 180^\\circ \\;\\Longrightarrow\\; \\alpha_{\\text{csúcs}} = 180^\\circ - \\beta = \\alpha',
        relatedStep: 1,
      },
      {
        title: '2. Párhuzamos eltolás az e és f között',
        explanation:
          'Mivel $e \\parallel f$, a felső egyenes a szelő mentén eltolva pontosan az alsó egyenesbe megy át. Az eltolás szögtartó, így az egyállású és a váltószögek is megegyeznek!',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Ha két párhuzamos egyenest egy szelővel elmetszünk, az egyállású szögek, a váltószögek és a csúcsszögek páronként egyenlők, a szomszédos (társszögek/mellékszögek) összege pedig $180^\\circ$.',
    funFacts: [
      {
        title: 'Eratoszthenész így mérte meg a Föld kerületét!',
        body: 'Kr. e. 240-ben Eratoszthenész a párhuzamos napsugarak váltószögeinek segítségével mindössze 2% hibával kiszámolta a Föld kerületét két egyiptomi város árnyékából!',
      },
    ],
    tryItPrompts: [
      'Állítsd a szelőt függőlegesre (P pontosan Q fölé)! Mennyi lesz ekkor α és β?',
    ],
    quiz: [
      {
        question: 'Két párhuzamos egyenest elmetsszük egy szelővel. Ha az egyik keletkező szög 64°, mennyi a mellékszöge?',
        options: ['26°', '64°', '116°', '128°'],
        correctIndex: 2,
        explanation: 'A mellékszögek összege 180°, ezért 180° − 64° = 116°.',
      },
    ],
  },

  // =========================================================================
  // 5–6. ÉVFOLYAM: TENGELYES TÜKRÖZÉS
  // =========================================================================
  {
    id: 'axial-reflection',
    categoryId: 'grade-5-6',
    title: 'Tengelyes tükrözés — Egybevágósági transzformáció',
    shortTitle: 'Tengelyes tükrözés',
    subtitle: 'Minden pont és tükörképe egyenlő távol van a tükörtengelytől, az összekötő szakasz pedig merőleges rá',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Húzd el az ABC háromszög csúcsait vagy döntsd meg a t tükörtengelyt! Figyeld meg, hogy az oldalak és szögek változatlanok maradnak, de a körüljárási irány megfordul.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 145, y: 120 },
      B: { x: 265, y: 295 },
      C: { x: 115, y: 265 },
      T1: { x: 350, y: 65 },
      T2: { x: 350, y: 375 },
    },
    controlPoints: [
      { id: 'A', label: 'A', constrain: (p) => clampPoint(p, 55, 645, 45, 385) },
      { id: 'B', label: 'B', constrain: (p) => clampPoint(p, 55, 645, 45, 385) },
      { id: 'C', label: 'C', constrain: (p) => clampPoint(p, 55, 645, 45, 385) },
      { id: 'T1', label: 'T', hint: 'Húzd a T pontot a tükörtengely elforgatásához!', constrain: (p) => clampPoint(p, 210, 490, 45, 130) },
    ],
    steps: [
      {
        title: 'Az eredeti ABC háromszög és a t tükörtengely',
        description:
          'Adott az $ABC$ háromszög és a $t$ tükörtengely. A tengelyes tükrözésnél képzeletben a $t$ egyenes mentén félbehajtjuk a rajzlapot!',
      },
      {
        title: 'Merőlegesek bocsátása a tükörtengelyre',
        description:
          'Minden csúcsból merőlegest bocsátunk a $t$ tengelyre ($F_A, F_B, F_C$ talppontok), majd a távolságot pontosan átmérjük a tengely túloldalára!',
        math: 'AA’ \\perp t, \\qquad AF_A = F_A A’',
      },
      {
        title: 'A tükörkép (A’B’C’) — távolság- és szögtartó!',
        description:
          'Az $A’B’C’$ háromszög oldalai és szögei pontosan megegyeznek az eredetivel ($\\triangle ABC \\cong \\triangle A’B’C’$), de a csúcsok sorrendje (óramutató járása) **megfordul**!',
        math: 'AB = A’B’, \\quad BC = B’C’, \\quad CA = C’A’',
      },
    ],
    buildScene: (pts) => {
      const { A, B, C, T1, T2 } = pts
      const A2 = reflectOverLine(A, T1, T2)
      const B2 = reflectOverLine(B, T1, T2)
      const C2 = reflectOverLine(C, T1, T2)
      const FA = mid(A, A2)
      const FB = mid(B, B2)
      const FC = mid(C, C2)

      const unitScale = 10 / 260

      const elements: SceneElement[] = [
        // Step 0: Axis t and original triangle
        { kind: 'line', id: 'axis-t', a: T1, b: T2, step: 0, style: 'violet', dashed: true, width: 2.5 },
        { kind: 'text', id: 'lbl-t', p: add(T2, { x: 16, y: -6 }), text: 't tengely', step: 0, style: 'violet', size: 13 },
        { kind: 'polygon', id: 'tri-orig', points: [A, B, C], step: 0, style: 'primary', width: 2.6, fill: 'rgba(37, 99, 235, 0.14)' },
        { kind: 'point', id: 'pt-T1', p: T1, step: 0, label: 'T', labelOffset: { x: 16, y: 0 }, style: 'violet', draggableId: 'T1' },
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: { x: -16, y: -12 }, style: 'crimson', draggableId: 'A' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: -16, y: 14 }, style: 'crimson', draggableId: 'B' },
        { kind: 'point', id: 'pt-C', p: C, step: 0, label: 'C', labelOffset: { x: -16, y: 12 }, style: 'crimson', draggableId: 'C' },

        // Step 1: Perpendicular reflection rays and right angles
        { kind: 'segment', id: 'ref-A', a: A, b: A2, step: 1, style: 'construction', width: 1.6 },
        { kind: 'segment', id: 'ref-B', a: B, b: B2, step: 1, style: 'construction', width: 1.6 },
        { kind: 'segment', id: 'ref-C', a: C, b: C2, step: 1, style: 'construction', width: 1.6 },
        { kind: 'rightAngle', id: 'ra-FA', vertex: FA, p1: A, p2: T2, size: 11, step: 1, style: 'violet' },
        { kind: 'rightAngle', id: 'ra-FB', vertex: FB, p1: B, p2: T1, size: 11, step: 1, style: 'violet' },
        { kind: 'point', id: 'pt-FA', p: FA, step: 1, style: 'violet', radius: 3.8 },
        { kind: 'point', id: 'pt-FB', p: FB, step: 1, style: 'violet', radius: 3.8 },
        { kind: 'point', id: 'pt-FC', p: FC, step: 1, style: 'violet', radius: 3.8 },

        // Step 2: Reflected triangle A'B'C'
        { kind: 'polygon', id: 'tri-refl', points: [A2, B2, C2], step: 2, style: 'emerald', width: 2.6, fill: 'rgba(5, 150, 105, 0.14)' },
        { kind: 'point', id: 'pt-A2', p: A2, step: 2, label: "A'", labelOffset: { x: 16, y: -12 }, style: 'emerald' },
        { kind: 'point', id: 'pt-B2', p: B2, step: 2, label: "B'", labelOffset: { x: 16, y: 14 }, style: 'emerald' },
        { kind: 'point', id: 'pt-C2', p: C2, step: 2, label: "C'", labelOffset: { x: 16, y: 12 }, style: 'emerald' },
      ]

      return {
        elements,
        measurements: [
          { label: 'AB = A’B’', value: fmt(dist(A, B) * unitScale), accent: 'blue' },
          { label: 'BC = B’C’', value: fmt(dist(B, C) * unitScale), accent: 'emerald' },
          { label: 'AF_A = F_A A’', value: fmt(dist(A, FA) * unitScale), accent: 'violet', note: 'Azonos távolság!' },
        ],
      }
    },
    proofIntro:
      'A tengelyes tükrözés az euklideszi geometria legalapvetőbb egybevágósági transzformációja: minden más egybevágóság (forgatás, eltolás) összerakható belőle!',
    proofSteps: [
      {
        title: '1. A tükörtengely a szakaszfelező merőleges',
        explanation:
          'Mivel $AF_A = F_A A’$ és $AA’ \\perp t$, a $t$ tengely pontosan az $AA’$ szakasz felezőmerőlegese. A $t$ tengely minden pontja önmagába megy át (fixpont)!',
        math: 'P \\in t \\;\\Longrightarrow\\; P’ = P',
        relatedStep: 1,
      },
      {
        title: '2. Távolság- és szögtartás',
        explanation:
          'A tükörtengelyre való merőleges vetítés és a távolság átmérése minden szakaszhosszt és szöget pontosan megőriz, ezért $\\triangle ABC \\cong \\triangle A’B’C’$.',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A tengelyes tükrözés egybevágó, de ellentétes körüljárású képet ad (ahogy a tükörben a jobb kezed bal kéznek látszik).',
    funFacts: [
      {
        title: 'Szimmetria a természetben',
        body: 'A pillangók szárnyai, a falevelek és az emberi arc is közel tengelyesen szimmetrikus — a biológiában bilaterális szimmetriának hívják!',
      },
    ],
    tryItPrompts: [
      'Húzd át a B csúcsot a tükörtengely túloldalára! Mit tapasztalsz B’-vel?',
      'Húzd a B csúcsot pontosan a t tengelyre: ilyenkor B és B’ egybeesik (fixpont)!',
    ],
    quiz: [
      {
        question: 'Mi a helyzete a tükörtengelynek egy P pont és a P’ tükörképe közötti PP’ szakaszhoz képest?',
        options: [
          'Párhuzamos a PP’ szakasszal',
          'A PP’ szakasz felezőmerőlegese',
          'Csak átmegy a P ponton',
          '60°-os szöget zár be vele',
        ],
        correctIndex: 1,
        explanation: 'A tengelyes tükrözés definíciója miatt a tükörtengely merőlegesen felezi a PP’ szakaszt.',
      },
    ],
  },

  // =========================================================================
  // 7. ÉVFOLYAM: HÁROMSZÖG-EGYENLŐTLENSÉG ÉS O–O–O SZERKESZTÉS
  // =========================================================================
  {
    id: 'triangle-inequality',
    categoryId: 'grade-7',
    title: 'Háromszög-egyenlőtlenség (a + b > c)',
    shortTitle: 'Háromszög-egyenlőtlenség',
    subtitle: 'Mikor szerkeszthető meg egy háromszög három adott oldalhosszból? Próbáld ki két körrel!',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Állítsd a b és a oldalak hosszát a csúszkával és a B pont húzásával! Ha a két kör összeér (a + b > c), megszületik a háromszög; ha nem érnek össze, lehetetlen háromszöget szerkeszteni!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 185, y: 295 },
      B: { x: 515, y: 295 },
    },
    controlPoints: [
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd balra-jobbra a B pontot a c alap növeléséhez (amíg szét nem válnak a körök!)',
        constrain: (p, pts) => ({
          x: clamp(p.x, pts.A.x + 95, 635),
          y: pts.A.y,
        }),
      },
    ],
    extraSlider: {
      label: 'A két szár összege (a és b sugár)',
      min: 80,
      max: 245,
      step: 5,
      defaultValue: 205,
      formatValue: (v) => `b = ${fmt((v * 10) / 330, 1)}, a = ${fmt(((v * 0.85) * 10) / 330, 1)}`,
    },
    steps: [
      {
        title: 'A c alap (AB szakasz) felvétele',
        description:
          'Először felvesszük a háromszög $c = AB$ oldalát. Célunk, hogy megtaláljuk a $C$ csúcsot, amely $A$-tól $b$, $B$-től pedig $a$ távolságra van!',
        math: 'AC = b, \\qquad BC = a',
      },
      {
        title: 'Két körív az A és B végpontokból',
        description:
          'Körzővel megrajzoljuk az $A$ középpontú $b$ sugarú és a $B$ középpontú $a$ sugarú kört. A $C$ csúcs csak a két kör metszéspontjában lehet!',
        tip: 'Húzd a B pontot jobbra, vagy csökkentsd a lenti csúszkát, hogy lásd, mi történik, amikor a + b ≤ c!',
      },
      {
        title: 'A háromszög-egyenlőtlenség feltétele: a + b > c',
        description:
          'A két kör pontosan akkor metszi egymást két pontban (ad valódi háromszöget), ha bármely két oldal összege **szigorúan nagyobb** a harmadik oldalnál!',
        math: 'a + b > c, \\qquad a + c > b, \\qquad b + c > a',
      },
    ],
    buildScene: (pts, sliderVal) => {
      const A = pts.A
      const B = { x: clamp(pts.B.x, A.x + 95, 635), y: A.y }
      const c = dist(A, B)
      const rB = sliderVal || 205 // AC = b
      const rA = rB * 0.85 // BC = a
      const inter = circleCircleIntersect(A, rB, B, rA)
      const valid = Boolean(inter && rA + rB > c + 2 && Math.abs(rA - rB) < c - 2)
      const C = inter ? (inter[0].y < inter[1].y ? inter[0] : inter[1]) : null

      const unitScale = 10 / 330
      const aU = rA * unitScale
      const bU = rB * unitScale
      const cU = c * unitScale

      const elements: SceneElement[] = [
        // Step 0: Base segment c = AB
        {
          kind: 'segment',
          id: 'seg-c',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 3.2,
          label: `c = ${fmt(cU)}`,
          labelOffset: { x: 0, y: 24 },
        },
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: { x: -16, y: 16 }, style: 'primary' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: 16, y: 16 }, style: 'crimson', draggableId: 'B' },

        // Step 1: Circles from A (radius b) and B (radius a)
        {
          kind: 'circle',
          id: 'circ-b',
          center: A,
          r: rB,
          step: 1,
          style: valid ? 'gold' : 'crimson',
          dashed: true,
          width: 1.9,
        },
        {
          kind: 'circle',
          id: 'circ-a',
          center: B,
          r: rA,
          step: 1,
          style: valid ? 'emerald' : 'crimson',
          dashed: true,
          width: 1.9,
        },

        // Step 2: Valid triangle or failure notice
        ...(valid && C
          ? [
              {
                kind: 'polygon' as const,
                id: 'tri-valid',
                points: [A, B, C],
                step: 2,
                style: 'emerald' as const,
                width: 0,
                fill: 'rgba(5, 150, 105, 0.14)',
              },
              {
                kind: 'segment' as const,
                id: 'seg-AC',
                a: A,
                b: C,
                step: 2,
                style: 'gold' as const,
                width: 3,
                label: `b = ${fmt(bU)}`,
                labelOffset: { x: -34, y: -12 },
              },
              {
                kind: 'segment' as const,
                id: 'seg-BC',
                a: B,
                b: C,
                step: 2,
                style: 'emerald' as const,
                width: 3,
                label: `a = ${fmt(aU)}`,
                labelOffset: { x: 34, y: -12 },
              },
              {
                kind: 'point' as const,
                id: 'pt-C',
                p: C,
                step: 2,
                label: 'C',
                labelOffset: { x: 0, y: -18 },
                style: 'emerald' as const,
                radius: 6,
              },
            ]
          : [
              {
                kind: 'text' as const,
                id: 'lbl-invalid',
                p: { x: (A.x + B.x) / 2, y: 120 },
                text: 'A két kör nem metszi egymást: a + b ≤ c (nincs háromszög!)',
                step: 2,
                style: 'crimson' as const,
                size: 14,
              },
            ]),
      ]

      return {
        elements,
        measurements: [
          { label: 'a + b összege', value: fmt(aU + bU), accent: valid ? 'emerald' : 'crimson' },
          { label: 'c alap', value: fmt(cU), accent: 'blue' },
          {
            label: 'Szerkeszthető?',
            value: valid ? 'IGEN (a + b > c)' : 'NEM (a + b ≤ c)',
            accent: valid ? 'emerald' : 'crimson',
          },
        ],
      }
    },
    proofIntro:
      'A háromszög-egyenlőtlenség a mindennapi életből is ismerős: két pont között mindig az egyenes szakasz a legrövidebb út!',
    proofSteps: [
      {
        title: '1. A legrövidebb út elve',
        explanation:
          'Ha $A$-ból $B$-be egyenesen mész ($c$ távolság), az mindig rövidebb, mint ha kitérőt teszel $C$ felé ($b + a$ távolság):',
        math: 'c < a + b',
        relatedStep: 2,
      },
      {
        title: '2. Körök metszési feltétele',
        explanation:
          'Az $A(b)$ és $B(a)$ körök középpontjainak távolsága $c$. Ha $a + b < c$, a körök kívül esnek egymáson; ha $a + b = c$, csak egy pontban érintkeznek az $AB$ szakaszon (lapos szakasz, nem háromszög).',
        relatedStep: 1,
      },
    ],
    proofConclusion:
      'Három szakaszból pontosan akkor szerkeszthető háromszög, ha a két rövidebb oldal összege nagyobb a leghosszabb oldalnál.',
    funFacts: [
      {
        title: 'Ezért nem létezik 3–4–8 cm-es háromszög',
        body: 'Hiába adunk meg három pozitív számot, ha 3 + 4 = 7 < 8, a két rövidebb pálca nem ér össze a 8 cm-es alap fölött!',
      },
    ],
    tryItPrompts: [
      'Csökkentsd a lenti csúszkát, amíg a két kör éppen szétválik! Hasonlítsd össze ilyenkor az a + b és a c értékét!',
    ],
    quiz: [
      {
        question: 'Melyik három oldalhosszból LEHET háromszöget szerkeszteni?',
        options: ['3 cm, 4 cm, 7 cm', '2 cm, 5 cm, 8 cm', '5 cm, 6 cm, 9 cm', '4 cm, 4 cm, 9 cm'],
        correctIndex: 2,
        explanation: 'Csak az 5, 6, 9 cm esetén nagyobb a két kisebb oldal összege a harmadiknál: 5 + 6 = 11 > 9.',
      },
    ],
  },

  // =========================================================================
  // 7. ÉVFOLYAM: SOKSZÖGEK BELSŐ SZÖGEI ÉS ÁTLÓINAK SZÁMA
  // =========================================================================
  {
    id: 'polygon-angles',
    categoryId: 'grade-7',
    title: 'Sokszögek belső szögei és átlóinak száma',
    shortTitle: 'Sokszögek szögei & átlói',
    subtitle: 'Egy csúcsból kiinduló átlókkal (n − 2) háromszögre bonthatunk minden konvex n-szöget!',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Állítsd a csúszkát n = 3 és 10 oldal között! Nézd meg, hogyan osztják fel az egy csúcsból húzott átlók a sokszöget (n − 2) darab háromszögre, és hány átlója van összesen!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 218 },
      V0: { x: 350, y: 58 },
    },
    controlPoints: [
      {
        id: 'V0',
        label: 'A',
        hint: 'Húzd az A csúcsot a sokszög elforgatásához vagy átméretezéséhez!',
        constrain: (p, pts) => {
          const d = dist(p, pts.O)
          const r = clamp(d, 95, 175)
          const dir = d < 1e-4 ? { x: 0, y: -1 } : norm(sub(p, pts.O))
          return add(pts.O, scale(dir, r))
        },
      },
    ],
    extraSlider: {
      label: 'Oldalak / csúcsok száma (n)',
      min: 3,
      max: 10,
      step: 1,
      defaultValue: 6,
      formatValue: (v) => `${v}-szög`,
    },
    steps: [
      {
        title: 'A szabályos konvex n-szög',
        description:
          'Veszünk egy $n$ csúcsú konvex sokszöget (a lenti csúszkával $3$-tól $10$-ig bármelyikre állíthatod!).',
        math: 'n \\text{ csúcs}, \\quad n \\text{ oldal}',
      },
      {
        title: 'Egy csúcsból induló átlók: (n − 3) átló, (n − 2) háromszög',
        description:
          'Az $A$ csúcsból nem húzhatunk átlót önmagába és a két szomszédjába, ezért pontosan $(n - 3)$ átló indul belőle — ezek $(n - 2)$ darab háromszögre vágják fel a sokszöget!',
        math: 'S_n = (n - 2) \\cdot 180^\\circ',
      },
      {
        title: 'Az összes átló száma: n(n − 3) / 2',
        description:
          'Minden egyes csúcsból $(n - 3)$ átló indul, de mindegyiket két végpontból is megszámoltuk, ezért osztunk $2$-vel!',
        math: 'd_n = \\frac{n(n - 3)}{2}',
      },
    ],
    buildScene: (pts, nVal) => {
      const O = pts.O
      const V0 = pts.V0
      const n = clamp(Math.round(nVal || 6), 3, 10)
      const V: Vec2[] = Array.from({ length: n }, (_, k) =>
        rotate(V0, O, (k * 2 * Math.PI) / n)
      )
      const out = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 19)

      const oneVertexDiags: SceneElement[] = []
      for (let k = 2; k <= n - 2; k++) {
        oneVertexDiags.push({
          kind: 'segment',
          id: `diag-v0-${k}`,
          a: V[0],
          b: V[k],
          step: 1,
          style: 'gold',
          width: 2.5,
        })
      }

      const otherDiags: SceneElement[] = []
      for (let i = 1; i < n; i++) {
        for (let j = i + 2; j < n; j++) {
          if (i === 0 && j === n - 1) continue
          otherDiags.push({
            kind: 'segment',
            id: `diag-${i}-${j}`,
            a: V[i],
            b: V[j],
            step: 2,
            style: 'construction',
            width: 1.3,
          })
        }
      }

      const sumAngles = (n - 2) * 180
      const oneAngle = sumAngles / n
      const totalDiags = (n * (n - 3)) / 2

      const elements: SceneElement[] = [
        {
          kind: 'polygon',
          id: 'poly-n',
          points: V,
          step: 0,
          style: 'primary',
          width: 2.8,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        ...otherDiags,
        ...oneVertexDiags,
        {
          kind: 'point',
          id: 'pt-V0',
          p: V[0],
          step: 0,
          label: 'A',
          labelOffset: out(V[0]),
          style: 'crimson',
          draggableId: 'V0',
        },
        ...V.slice(1).map((p, idx) => ({
          kind: 'point' as const,
          id: `pt-V${idx + 1}`,
          p,
          step: 0,
          style: 'primary' as const,
          radius: 4.5,
        })),
      ]

      return {
        elements,
        measurements: [
          { label: 'Háromszögek (n−2)', value: `${n - 2} db`, accent: 'gold' },
          { label: 'Belső szögek összege', value: `${sumAngles}°`, accent: 'blue' },
          { label: '1 belső szög (szab.)', value: `${fmt(oneAngle, 1)}°`, accent: 'emerald' },
          { label: 'Összes átló', value: `${totalDiags} db`, accent: 'violet' },
        ],
      }
    },
    proofIntro:
      'Nem kell külön bemagolni a négy-, öt-, hat- vagy nyolcszög szögösszegét — egyetlen háromszögelési trükk minden $n$-szögre megadja!',
    proofSteps: [
      {
        title: '1. Felbontás (n − 2) háromszögre',
        explanation:
          'Az $A$ csúcsból húzott $(n - 3)$ átló a sokszöget $(n - 2)$ darab nem átfedő háromszögre bontja. Mivel minden háromszög szögösszege $180^\\circ$:',
        math: 'S_n = (n - 2) \\cdot 180^\\circ',
        relatedStep: 1,
      },
      {
        title: '2. Az átlók megszámolása',
        explanation:
          'Az $n$ csúcs mindegyikéből $(n - 3)$ átló indul. Az $n(n - 3)$ szorzatban azonban minden $XY$ átlót kétszer számoltunk ($X$-ből $Y$-ba és $Y$-ból $X$-be):',
        math: 'd_n = \\frac{n(n - 3)}{2}',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Bármely konvex $n$-szög belső szögeinek összege $(n - 2) \\cdot 180^\\circ$, külső szögeinek összege pedig mindig pontosan $360^\\circ$!',
    funFacts: [
      {
        title: 'Hány átlója van egy 100-szögnek?',
        body: 'A képlet azonnal megmondja: 100 · 97 / 2 = 4850 átló!',
      },
    ],
    tryItPrompts: [
      'Állítsd a csúszkát 3-ról sorban 10-ig! Hány fokkal nő a belső szögek összege minden egyes új oldalnál?',
    ],
    quiz: [
      {
        question: 'Mennyi egy konvex nyolcszög (n = 8) belső szögeinek összege?',
        options: ['720°', '900°', '1080°', '1440°'],
        correctIndex: 2,
        explanation: 'S₈ = (8 − 2) · 180° = 6 · 180° = 1080°.',
      },
    ],
  },

  // =========================================================================
  // 7. ÉVFOLYAM: TRAPÉZ ÉS PARALELOGRAMMA TERÜLETE ÁTDARABOLÁSSAL
  // =========================================================================
  {
    id: 'quadrilaterals-area',
    categoryId: 'grade-7',
    title: 'Trapéz területe — Vizuális átdarabolás téglalappá',
    shortTitle: 'Trapéz & négyszög területe',
    subtitle: 'Miért éppen (a + c)/2 · m a trapéz területe? Forgasd át a két szárnyat a csúszkával!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Húzd el a trapéz csúcsait, majd csúsztasd el az átdarabolás csúszkát 0%-ról 100%-ra! A középvonalnál levágott két kis háromszög pontosan egy téglalappá egészíti ki a trapézt!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 120, y: 330 },
      B: { x: 560, y: 330 },
      D: { x: 210, y: 125 },
      C: { x: 455, y: 125 },
    },
    controlPoints: [
      {
        id: 'D',
        label: 'D',
        hint: 'Húzd a D csúcsot a felső alap bal végének és a magasságnak az állításához!',
        constrain: (p, pts) => clampPoint(p, 110, pts.C.x - 75, 70, 235),
      },
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C csúcsot a c felső alap hosszának változtatásához!',
        constrain: (p, pts) => ({
          x: clamp(p.x, pts.D.x + 75, 570),
          y: pts.D.y,
        }),
      },
    ],
    extraSlider: {
      label: 'Átdarabolás téglalappá',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 0,
      formatValue: (v) => (v === 0 ? 'Eredeti trapéz' : v === 100 ? 'Középvonal × m téglalap' : `${v}%`),
    },
    steps: [
      {
        title: 'A trapéz (a és c párhuzamos alapok, m magasság)',
        description:
          'Adott az $ABCD$ trapéz, amelynek alsó alapja $a = AB$, felső alapja $c = CD$ ($AB \\parallel CD$), magassága pedig $m$.',
        math: 'T_{\\text{trapéz}} = \\frac{a + c}{2} \\cdot m',
      },
      {
        title: 'A szárak felezőpontja és a k középvonal',
        description:
          'Megfelezzük a két szárat ($M_1$ és $M_2$). Az őket összekötő **középvonal** hossza pontosan a két alap számtani közepe: $k = \\frac{a + c}{2}$!',
        math: 'k = M_1 M_2 = \\frac{a + c}{2}',
      },
      {
        title: 'A két felesleges háromszög átforgatása 180°-kal',
        description:
          'Húzd a lenti **Átdarabolás** csúszkát 0%-ról 100%-ra! Az $M_1$ és $M_2$ pontokból bocsátott merőlegeseknél levágott két alsó derékszögű háromszög $180^\\circ$-kal elforgatva pontosan kitölti a felső hiányokat — kész a $k \\times m$-es téglalap!',
        math: 'T = k \\cdot m = \\frac{a + c}{2} \\cdot m',
        tip: 'Állítsd D-t és C-t úgy, hogy c = a legyen: visszakapod a paralelogramma T = a · m képletét!',
      },
    ],
    buildScene: (pts, sliderVal) => {
      const A = pts.A
      const B = pts.B
      const D = pts.D
      const C: Vec2 = { x: Math.max(D.x + 75, pts.C.x), y: D.y }

      const M1 = mid(A, D)
      const M2 = mid(B, C)
      const yBot = A.y
      const yTop = D.y

      // Vertical cut feet on bottom and top lines
      const Lbot: Vec2 = { x: M1.x, y: yBot }
      const Ltop: Vec2 = { x: M1.x, y: yTop }
      const Rbot: Vec2 = { x: M2.x, y: yBot }
      const Rtop: Vec2 = { x: M2.x, y: yTop }

      const t = sliderVal / 100
      const angle = t * Math.PI // Rotate 0 -> 180 deg around M1 and M2!

      // Left wing triangle (A, Lbot, M1) rotated around M1 by +angle (if A.x < M1.x) or -angle
      const rotL = [
        rotate(A, M1, angle),
        rotate(Lbot, M1, angle),
        M1,
      ]
      const rotR = [
        rotate(B, M2, -angle),
        rotate(Rbot, M2, -angle),
        M2,
      ]

      const a = dist(A, B)
      const c = dist(D, C)
      const m = yBot - yTop
      const k = (a + c) / 2
      const unitScale = 10 / 440
      const aU = a * unitScale
      const cU = c * unitScale
      const mU = m * unitScale
      const kU = k * unitScale

      const elements: SceneElement[] = [
        // Central permanent polygon inside vertical cuts [Lbot, Rbot, M2, C, D, M1]
        {
          kind: 'polygon',
          id: 'trap-core',
          points: t < 0.02 ? [A, B, C, D] : [Lbot, Rbot, M2, C, D, M1],
          step: 0,
          style: 'primary',
          width: 2.3,
          fill: 'rgba(37, 99, 235, 0.14)',
        },
        // Moving wings (visible on step 2 or when slider > 0)
        ...(t >= 0.02
          ? [
              {
                kind: 'polygon' as const,
                id: 'wing-left',
                points: rotL,
                step: 2,
                style: 'gold' as const,
                width: 2.2,
                fill: 'rgba(217, 119, 6, 0.34)',
              },
              {
                kind: 'polygon' as const,
                id: 'wing-right',
                points: rotR,
                step: 2,
                style: 'emerald' as const,
                width: 2.2,
                fill: 'rgba(5, 150, 105, 0.32)',
              },
            ]
          : []),
        // Target rectangle outline at step 2
        {
          kind: 'polygon',
          id: 'target-rect',
          points: [Lbot, Rbot, Rtop, Ltop],
          step: 2,
          style: 'violet',
          dashed: true,
          width: 1.8,
          fill: 'none',
        },
        // Base & top segments
        {
          kind: 'segment',
          id: 'seg-a',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `a = ${fmt(aU)}`,
          labelOffset: { x: 0, y: 22 },
        },
        {
          kind: 'segment',
          id: 'seg-c',
          a: D,
          b: C,
          step: 0,
          style: 'primary',
          width: 2.8,
          label: `c = ${fmt(cU)}`,
          labelOffset: { x: 0, y: -20 },
        },
        // Height m indicator
        {
          kind: 'segment',
          id: 'seg-m',
          a: { x: 605, y: yTop },
          b: { x: 605, y: yBot },
          step: 0,
          style: 'crimson',
          dashed: true,
          width: 2,
          label: `m = ${fmt(mU)}`,
          labelOffset: { x: 34, y: 0 },
        },
        // Step 1: Midline k = M1 M2
        {
          kind: 'segment',
          id: 'seg-midline',
          a: M1,
          b: M2,
          step: 1,
          style: 'gold',
          width: 3.4,
          label: `k = (a+c)/2 = ${fmt(kU)}`,
          labelOffset: { x: 0, y: -15 },
        },
        { kind: 'point', id: 'pt-M1', p: M1, step: 1, label: 'M₁', labelOffset: { x: -20, y: 0 }, style: 'gold', radius: 5.5 },
        { kind: 'point', id: 'pt-M2', p: M2, step: 1, label: 'M₂', labelOffset: { x: 22, y: 0 }, style: 'gold', radius: 5.5 },

        // Vertices
        { kind: 'point', id: 'pt-A', p: A, step: 0, label: 'A', labelOffset: { x: -16, y: 14 }, style: 'primary' },
        { kind: 'point', id: 'pt-B', p: B, step: 0, label: 'B', labelOffset: { x: 16, y: 14 }, style: 'primary' },
        { kind: 'point', id: 'pt-D', p: D, step: 0, label: 'D', labelOffset: { x: -16, y: -14 }, style: 'crimson', draggableId: 'D' },
        { kind: 'point', id: 'pt-C', p: C, step: 0, label: 'C', labelOffset: { x: 16, y: -14 }, style: 'crimson', draggableId: 'C' },
      ]

      return {
        elements,
        measurements: [
          { label: 'Középvonal k = (a+c)/2', value: fmt(kU), accent: 'gold' },
          { label: 'Magasság (m)', value: fmt(mU), accent: 'crimson' },
          { label: 'Terület T = k · m', value: fmt(kU * mU), accent: 'emerald' },
        ],
      }
    },
    proofIntro:
      'A trapéz területképlete valójában egy téglalap területképlete: az átlagos szélességet ($k$) szorozzuk a magassággal ($m$)!',
    proofSteps: [
      {
        title: '1. Két egybevágó derékszögű háromszög a száraknál',
        explanation:
          'Mivel $M_1$ az $AD$ szár felezőpontja ($AM_1 = M_1D$), a függőleges vágóvonal és a két párhuzamos alap egybevágó derékszögű háromszögeket metsz le alul és felül.',
        relatedStep: 2,
      },
      {
        title: '2. Az átforgatott téglalap területe',
        explanation:
          'A $180^\\circ$-os elforgatás nem változtatja meg a területet! A kapott téglalap szélessége pontosan a középvonal ($k = \\frac{a + c}{2}$), magassága pedig $m$:',
        math: 'T = k \\cdot m = \\frac{a + c}{2} \\cdot m',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A trapéz területe egyenlő a középvonal és a magasság szorzatával — ez speciális esetként tartalmazza a paralelogrammát ($a = c \\Rightarrow T = a\\cdot m$) és a háromszöget is ($c = 0 \\Rightarrow T = \\frac{a\\cdot m}{2}$)!',
    funFacts: [
      {
        title: 'Egyetlen képlet három alakzatra!',
        body: 'Ha c = a, a trapéz paralelogramma lesz (T = a·m); ha c = 0-ra összehúzzuk, háromszöget kapunk (T = a·m / 2)!',
      },
    ],
    tryItPrompts: [
      'Húzd az „Átdarabolás téglalappá” csúszkát lassan 0%-ról 100%-ra, majd húzd el D-t és C-t is!',
    ],
    quiz: [
      {
        question: 'Egy trapéz párhuzamos alapjai 12 cm és 8 cm, magassága 5 cm. Mekkora a területe?',
        options: ['40 cm²', '50 cm²', '60 cm²', '100 cm²'],
        correctIndex: 1,
        explanation: 'A középvonal k = (12 + 8) / 2 = 10 cm, így a terület T = 10 · 5 = 50 cm².',
      },
    ],
  },
]
