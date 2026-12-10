import {
  add,
  angleBetweenDeg,
  angleOf,
  circleCircleIntersect,
  clamp,
  clampPoint,
  dist,
  fmt,
  mid,
  norm,
  perpCCW,
  rotate,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

function onCircle(p: Vec2, O: Vec2, R: number): Vec2 {
  const a = angleOf(O, p)
  return { x: O.x + R * Math.cos(a), y: O.y + R * Math.sin(a) }
}

export const CIRCLE_AND_CONSTRUCTION_LESSONS: Lesson[] = [
  // =========================================================================
  // 3.1 KERÜLETI ÉS KÖZÉPPONTI SZÖGEK TÉTELE
  // =========================================================================
  {
    id: 'inscribed-angle',
    categoryId: 'circles',
    title: 'Kerületi és középponti szögek tétele',
    shortTitle: 'Kerületi & középponti szög',
    subtitle: 'Ugyanahhoz a körívhez tartozó középponti szög mindig kétszerese a kerületi szögnek',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Húzd körbe a P pontot a köríven! Hiába torzul el teljesen az APB háromszög, a kerületi szög értéke egy tizedfokot sem változik — mindig pontosan fele a középponti szögnek.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 218 },
      A: { x: 222, y: 320 },
      B: { x: 478, y: 320 },
      P: { x: 295, y: 63 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A pontot az AB körív méretének megváltoztatásához',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot a középponti szög növeléséhez vagy csökkentéséhez',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd végig a P pontot a körön, és figyeld a kerületi szöget!',
        constrain: (p, pts) => onCircle(p, pts.O, 165),
      },
    ],
    steps: [
      {
        title: 'Körív és a középponti szög (∠AOB)',
        description:
          'Veszünk egy $O$ középpontú kört és rajta két pontot ($A, B$). Az $OA$ és $OB$ sugarak által bezárt $\\angle AOB$ szöget nevezzük az $AB$ ívhez tartozó **középponti szögnek**.',
        math: '\\omega = \\angle AOB',
      },
      {
        title: 'Kerületi szög (∠APB) a köríven',
        description:
          'Kijelölünk egy $P$ pontot a körön, és összekötjük $A$-val és $B$-vel. A keletkező $\\angle APB$ a **kerületi szög**. Húzd körbe a $P$ pontot: a nagyobbik íven végig állandó, és pontosan fele $\\omega$-nak!',
        math: '\\varphi = \\angle APB = \\frac{\\omega}{2}',
        tip: 'Mi történik, ha P-t áthúzod a másik (kisebbik) AB ívre? Ekkor a két kerületi szög összege 180° lesz!',
      },
      {
        title: 'Bizonyítás: a POQ átmérő behúzása',
        description:
          'Húzzuk be a $P$-ből az $O$-n átmenő átmérőt ($Q$ pontig)! Az $OAP$ és $OBP$ háromszögek egyenlő szárúak ($OP = OA = OB = r$). A külső szög tételéből azonnal következik, hogy a középponti szög $2\\alpha + 2\\beta = 2(\\alpha + \\beta)$!',
        math: '\\angle AOQ = 2\\alpha, \\quad \\angle BOQ = 2\\beta \\;\\Longrightarrow\\; \\angle AOB = 2 \\cdot \\angle APB',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 165
      const A = onCircle(pts.A, O, R)
      const B = onCircle(pts.B, O, R)
      const P = onCircle(pts.P, O, R)
      const Q = add(O, sub(O, P))

      const centralMinor = angleBetweenDeg(O, A, B)
      const inscribed = angleBetweenDeg(P, A, B)

      // Determine whether P is on the major arc (inscribed ≈ centralMinor / 2) or minor arc (inscribed ≈ 180 - centralMinor/2)
      const isMajorArc = Math.abs(inscribed * 2 - centralMinor) < 1.5
      const arcAngle = isMajorArc ? centralMinor : 360 - centralMinor

      const out = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 21)

      const elements: SceneElement[] = [
        // Step 0: Circle, radii OA, OB, central angle
        {
          kind: 'circle',
          id: 'circ-inscribed',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2.1,
        },
        {
          kind: 'segment',
          id: 'seg-OA',
          a: O,
          b: A,
          step: 0,
          style: 'gold',
          width: 2.4,
        },
        {
          kind: 'segment',
          id: 'seg-OB',
          a: O,
          b: B,
          step: 0,
          style: 'gold',
          width: 2.4,
        },
        {
          kind: 'angleArc',
          id: 'ang-AOB',
          vertex: O,
          p1: A,
          p2: B,
          r: 34,
          step: 0,
          label: `${fmt(centralMinor, 0)}°`,
          style: 'gold',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: 14, y: -12 },
          style: 'gold',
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

        // Step 1: Chords PA, PB and inscribed angle
        {
          kind: 'segment',
          id: 'seg-PA',
          a: P,
          b: A,
          step: 1,
          style: 'emerald',
          width: 2.8,
        },
        {
          kind: 'segment',
          id: 'seg-PB',
          a: P,
          b: B,
          step: 1,
          style: 'emerald',
          width: 2.8,
        },
        {
          kind: 'angleArc',
          id: 'ang-APB',
          vertex: P,
          p1: A,
          p2: B,
          r: 36,
          step: 1,
          label: `${fmt(inscribed, 1)}°`,
          style: 'emerald',
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 1,
          label: 'P',
          labelOffset: out(P),
          style: 'crimson',
          draggableId: 'P',
        },

        // Step 2: Proof diameter PQ
        {
          kind: 'segment',
          id: 'seg-PQ',
          a: P,
          b: Q,
          step: 2,
          style: 'violet',
          dashed: true,
          width: 2,
        },
        {
          kind: 'point',
          id: 'pt-Q',
          p: Q,
          step: 2,
          label: 'Q',
          labelOffset: out(Q),
          style: 'violet',
          radius: 4.5,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Ívhez tartozó középponti szög', value: `${fmt(arcAngle, 1)}°`, accent: 'gold' },
          { label: 'Kerületi szög (∠APB)', value: `${fmt(inscribed, 1)}°`, accent: 'emerald' },
          {
            label: 'Középponti / Kerületi',
            value: fmt(arcAngle / Math.max(0.1, inscribed), 3),
            accent: 'violet',
            note: 'Mindig 2,000!',
          },
        ],
      }
    },
    proofIntro:
      'A tétel a Thalész-tétel általánosítása (ha a középponti szög $180^\\circ$, akkor a kerületi szög éppen $90^\\circ$!). Itt is az egyenlő szárú háromszögek segítenek.',
    proofSteps: [
      {
        title: '1. Az átmérő két részre bontja a szöget',
        explanation:
          'Húzzuk be a $P$-n és $O$-n átmenő $PQ$ átmérőt! Ez az $\\angle APB$ szöget $\\alpha = \\angle APO$ és $\\beta = \\angle BPO$ részekre bontja (ha $O$ a szögtartomány belsejében van).',
        math: '\\angle APB = \\alpha + \\beta',
        relatedStep: 2,
      },
      {
        title: '2. Külső szög tétel az OAP és OBP háromszögekben',
        explanation:
          'Mivel $OP = OA = r$, az $OAP$ egyenlő szárú háromszög két alapszöge egyaránt $\\alpha$. Egy háromszög külső szöge egyenlő a nem mellette fekvő két belső szög összegével:',
        math: '\\angle AOQ = \\alpha + \\alpha = 2\\alpha, \\qquad \\angle BOQ = \\beta + \\beta = 2\\beta',
        relatedStep: 2,
      },
      {
        title: '3. Összeadás (vagy kivonás)',
        explanation:
          'A két középponti rész összege adja a teljes középponti szöget (ha $O$ kívül esik a szögtartományon, ugyanez kivonással: $2\\alpha - 2\\beta = 2(\\alpha - \\beta)$ adódik):',
        math: '\\angle AOB = 2\\alpha + 2\\beta = 2(\\alpha + \\beta) = 2 \\cdot \\angle APB',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Minden ugyanahhoz az ívhez tartozó kerületi szög egyenlő egymással, és pontosan fele a középponti szögnek.',
    funFacts: [
      {
        title: 'Látószögkörív a navigációban',
        body: 'Hajósok évszázadokon át használták a kerületi szögek tételét helyzetmeghatározásra: ha két világítótornyot adott szögben látnak, pontosan tudják, melyik köríven tartózkodnak!',
      },
    ],
    tryItPrompts: [
      'Állítsd A-t és B-t egymással szembe (180°-ra): visszakapod a Thalész-tételt!',
      'Húzd át P-t a két pont közötti kisebbik körívre! Mekkora lesz ott ∠APB?',
    ],
    quiz: [
      {
        question: 'Ha egy körívhez tartozó középponti szög 110°, mekkora az ugyanahhoz az ívhez tartozó kerületi szög?',
        options: ['220°', '110°', '70°', '55°'],
        correctIndex: 3,
        explanation: 'A kerületi szög mindig a középponti szög fele: 110° / 2 = 55°.',
      },
    ],
  },

  // =========================================================================
  // 3.2 ÉRINTŐ SZERKESZTÉSE KÜLSŐ PONTBÓL KÖRHÖZ
  // =========================================================================
  {
    id: 'circle-tangent',
    categoryId: 'circles',
    title: 'Érintő szerkesztése külső pontból körhöz',
    shortTitle: 'Érintő szerkesztése',
    subtitle: 'Hogyan találjuk meg pontosan az érintési pontokat Thalész körével?',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Szemmértékkel könnyű nagyjából érintőt rajzolni, de hogyan szerkesszük meg egzaktul körzővel és vonalzóval? A titok a Thalész-tétel zseniális alkalmazása!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 235, y: 215 },
      P: { x: 565, y: 215 },
    },
    controlPoints: [
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd el a külső P pontot közelebb vagy távolabb a körtől!',
        constrain: (p, pts) => {
          const O = pts.O
          const R = 105
          const clamped = clampPoint(p, 55, 650, 50, 385)
          const d = dist(clamped, O)
          if (d < R + 32) {
            const dir = d < 1e-4 ? { x: 1, y: 0 } : norm(sub(clamped, O))
            return add(O, scale(dir, R + 32))
          }
          return clamped
        },
      },
    ],
    steps: [
      {
        title: 'Adott az O középpontú kör és a külső P pont',
        description:
          'Adott egy $k(O, r)$ kör és rajta kívül egy $P$ pont. Olyan $PT$ egyenest keresünk, amely pontosan egy pontban érinti a kört — vagyis $OT \\perp PT$.',
        math: 'OT \\perp PT \\iff \\angle OTP = 90^\\circ',
      },
      {
        title: 'Az OP szakasz és M felezőpontja',
        description:
          'Összekötjük a kör $O$ középpontját a külső $P$ ponttal, majd megszerkesztjük az $OP$ szakasz $M$ felezőpontját.',
        math: 'OM = MP = \\frac{OP}{2}',
      },
      {
        title: 'Az OP fölé rajzolt Thalész-kör',
        description:
          'Körzővel megrajzoljuk az $M$ középpontú, $MO$ sugarú kört (az $OP$ szakasz Thalész-körét). Ez pontosan két pontban, $T_1$-ben és $T_2$-ben metszi az eredeti kört!',
        math: 'T_1, T_2 = k(O, r) \\cap k(M, MO)',
      },
      {
        title: 'A két érintő egyenes és az egyenlő érintőszakaszok',
        description:
          'Összekötjük $P$-t $T_1$-gyel és $T_2$-vel! Thalész tétele szerint $\\angle OT_1P = \\angle OT_2P = 90^\\circ$, tehát mindkét egyenes pontos érintő, ráadásul $PT_1 = PT_2$!',
        math: 'PT_1 = PT_2 = \\sqrt{OP^2 - r^2}',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const R = 105
      const P = pts.P
      const M = mid(O, P)
      const rThales = dist(M, O)
      const inter = circleCircleIntersect(O, R, M, rThales)
      const T1 = inter ? inter[0] : { x: O.x, y: O.y - R }
      const T2 = inter ? inter[1] : { x: O.x, y: O.y + R }

      const unitScale = 10 / 210
      const opU = dist(O, P) * unitScale
      const rU = R * unitScale
      const pt1U = dist(P, T1) * unitScale
      const pt2U = dist(P, T2) * unitScale

      const outO = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 20)

      const elements: SceneElement[] = [
        // Step 0: Original circle & P
        {
          kind: 'circle',
          id: 'circ-orig',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2.5,
          fill: 'rgba(37, 99, 235, 0.07)',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: -16, y: 0 },
          style: 'primary',
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 0,
          label: 'P',
          labelOffset: { x: 18, y: 0 },
          style: 'crimson',
          draggableId: 'P',
        },

        // Step 1: Segment OP & midpoint M
        {
          kind: 'segment',
          id: 'seg-OP',
          a: O,
          b: P,
          step: 1,
          style: 'muted',
          dashed: true,
          width: 1.8,
        },
        {
          kind: 'point',
          id: 'pt-M',
          p: M,
          step: 1,
          label: 'M',
          labelOffset: { x: 0, y: 18 },
          style: 'violet',
          radius: 5,
        },

        // Step 2: Thales circle over OP & intersections T1, T2
        {
          kind: 'circle',
          id: 'circ-thales',
          center: M,
          r: rThales,
          step: 2,
          style: 'construction',
          width: 1.8,
        },
        {
          kind: 'point',
          id: 'pt-T1',
          p: T1,
          step: 2,
          label: 'T₁',
          labelOffset: outO(T1),
          style: 'emerald',
          radius: 6,
        },
        {
          kind: 'point',
          id: 'pt-T2',
          p: T2,
          step: 2,
          label: 'T₂',
          labelOffset: outO(T2),
          style: 'emerald',
          radius: 6,
        },

        // Step 3: Tangent rays, radii, right angles
        {
          kind: 'line',
          id: 'ray-PT1',
          a: P,
          b: T1,
          ray: true,
          step: 3,
          style: 'gold',
          width: 2.2,
        },
        {
          kind: 'line',
          id: 'ray-PT2',
          a: P,
          b: T2,
          ray: true,
          step: 3,
          style: 'gold',
          width: 2.2,
        },
        {
          kind: 'segment',
          id: 'seg-PT1',
          a: P,
          b: T1,
          step: 3,
          style: 'emerald',
          width: 3.4,
          ticks: 2,
        },
        {
          kind: 'segment',
          id: 'seg-PT2',
          a: P,
          b: T2,
          step: 3,
          style: 'emerald',
          width: 3.4,
          ticks: 2,
        },
        {
          kind: 'segment',
          id: 'seg-OT1',
          a: O,
          b: T1,
          step: 3,
          style: 'primary',
          width: 2,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'seg-OT2',
          a: O,
          b: T2,
          step: 3,
          style: 'primary',
          width: 2,
          ticks: 1,
        },
        {
          kind: 'rightAngle',
          id: 'ra-T1',
          vertex: T1,
          p1: O,
          p2: P,
          size: 13,
          step: 3,
          style: 'crimson',
        },
        {
          kind: 'rightAngle',
          id: 'ra-T2',
          vertex: T2,
          p1: O,
          p2: P,
          size: 13,
          step: 3,
          style: 'crimson',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Kör sugara (r)', value: fmt(rU), accent: 'blue' },
          { label: 'OP távolság', value: fmt(opU), accent: 'default' },
          { label: 'PT₁ érintőszakasz', value: fmt(pt1U), accent: 'emerald' },
          { label: 'PT₂ érintőszakasz', value: fmt(pt2U), accent: 'emerald', note: '= PT₁' },
        ],
      }
    },
    proofIntro:
      'Két alapvető ismeret találkozik itt: az érintő merőleges az érintési pontba húzott sugárra, és a Thalész-kör pont azokat a pontokat adja meg, ahonnan $OP$ derékszögben látszik.',
    proofSteps: [
      {
        title: '1. Thalész tétele a metszéspontokra',
        explanation:
          'Mivel $T_1$ és $T_2$ rajta van az $OP$ átmérőjű Thalész-körön, a tétel miatt az $OT_1P$ és $OT_2P$ háromszögek derékszögűek:',
        math: '\\angle OT_1P = 90^\\circ, \\qquad \\angle OT_2P = 90^\\circ',
        relatedStep: 3,
      },
      {
        title: '2. Érintő tulajdonság',
        explanation:
          'A $PT_1$ egyenes áthalad a kör $T_1$ pontján, és merőleges az $OT_1$ sugárra — ez pontosan a kör érintőjének feltétele!',
        relatedStep: 3,
      },
      {
        title: '3. Miért egyenlő PT₁ és PT₂?',
        explanation:
          'Mindkét derékszögű háromszög átfogója $OP$, egyik befogója pedig a kör $r$ sugara. Püthagorasz tételéből:',
        math: 'PT_1 = \\sqrt{OP^2 - r^2} = PT_2',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Külső pontból egy körhöz mindig pontosan két érintő húzható, és a két érintőszakasz hossza mindig egyenlő.',
    funFacts: [
      {
        title: 'Milyen messzire látunk a Földön a horizontig?',
        body: 'Ha egy kilátóból (P pont) nézzük a Föld (O középpontú kör) horizontját, látóvonalunk pontosan egy érintő! A PT = √(OP² − r²) képlettel számolható ki a látótávolság.',
      },
    ],
    tryItPrompts: [
      'Húzd a P pontot egészen közel a körhöz! Mi történik a két érintő által bezárt szöggel?',
      'Húzd P-t messzire jobbra! Közelít-e a két érintő a párhuzamoshoz?',
    ],
    quiz: [
      {
        question: 'Ha a kör sugara r = 6 cm, a külső P pont távolsága a középponttól OP = 10 cm, mekkora a PT₁ érintőszakasz?',
        options: ['4 cm', '8 cm', '11,66 cm', '16 cm'],
        correctIndex: 1,
        explanation: 'Az OT₁P derékszögű háromszögből PT₁ = √(10² − 6²) = √(100 − 36) = √64 = 8 cm.',
      },
    ],
  },

  // =========================================================================
  // 4.1 SZAKASZFELEZŐ MERŐLEGES SZERKESZTÉSE
  // =========================================================================
  {
    id: 'perpendicular-bisector',
    categoryId: 'constructions',
    title: 'Szakaszfelező merőleges szerkesztése',
    shortTitle: 'Szakaszfelező merőleges',
    subtitle: 'Az euklideszi szerkesztések legfontosabb alapköve: két azonos körívből tökéletes felezés és derékszög',
    difficulty: 'Alap',
    durationMin: 4,
    summary:
      'Minden összetettebb szerkesztés (köré írt kör, aranymetszés, érintő) alapja ez a két körív. Nézd meg a rejtett rombuszt, amely egy pillanat alatt megmagyarázza, miért működik!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 185, y: 235 },
      B: { x: 515, y: 205 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        constrain: (p, pts) => {
          const c = clampPoint(p, 90, 610, 90, 355)
          return dist(c, pts.B) < 90 ? pts.A : c
        },
      },
      {
        id: 'B',
        label: 'B',
        constrain: (p, pts) => {
          const c = clampPoint(p, 90, 610, 90, 355)
          return dist(c, pts.A) < 90 ? pts.B : c
        },
      },
    ],
    extraSlider: {
      label: 'Körzőnyílás aránya (r / AB)',
      min: 55,
      max: 95,
      step: 1,
      defaultValue: 68,
      formatValue: (v) => `${(v / 100).toFixed(2).replace('.', ',')} · AB`,
    },
    steps: [
      {
        title: 'Adott az AB szakasz',
        description:
          'Veszünk egy tetszőleges $AB$ szakaszt. Vonalzóval nem mérünk, csak körzővel és egyenes vonalzóval fogjuk megtalálni a pontos felezőpontját és a rá merőleges egyenest.',
      },
      {
        title: 'Körív az A végpontból (r > AB/2)',
        description:
          'A körzőt kinyitjuk a szakasz felénél nagyobb $r$ nyílásra (ezt a lenti csúszkával is állíthatod!), és az $A$ pontból kört/körívet rajzolunk.',
        math: 'r > \\frac{AB}{2}',
      },
      {
        title: 'Azonos sugarú körív a B végpontból',
        description:
          'Ugyanazzal az $r$ körzőnyílással a $B$ pontból is körívet húzunk. A két körív két pontban, $P$-ben és $Q$-ban metszi egymást.',
        math: 'PA = PB = QA = QB = r',
      },
      {
        title: 'A PQ szakaszfelező merőleges és a rejtett rombusz',
        description:
          'Összekötjük $P$-t és $Q$-t! A $PQ$ egyenes pontosan megfelezi az $AB$ szakaszt az $F$ pontban, és merőleges rá — mert az $APBQ$ négyszög minden oldala $r$, tehát **rombusz**!',
        math: 'AF = FB, \\qquad PQ \\perp AB',
      },
    ],
    buildScene: (pts, ratioPct) => {
      const { A, B } = pts
      const d = dist(A, B)
      const r = d * (ratioPct / 100)
      const F = mid(A, B)
      const inter = circleCircleIntersect(A, r, B, r)
      const P = inter ? inter[0] : add(F, { x: 0, y: -100 })
      const Q = inter ? inter[1] : add(F, { x: 0, y: 100 })
      const unitScale = 10 / 330

      const elements: SceneElement[] = [
        // Step 0: Segment AB
        {
          kind: 'segment',
          id: 'seg-AB',
          a: A,
          b: B,
          step: 0,
          style: 'primary',
          width: 3,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 0,
          label: 'A',
          labelOffset: { x: -18, y: 6 },
          style: 'crimson',
          draggableId: 'A',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 18, y: 6 },
          style: 'crimson',
          draggableId: 'B',
        },

        // Step 1: Circle from A
        {
          kind: 'circle',
          id: 'circ-A',
          center: A,
          r,
          step: 1,
          style: 'construction',
          width: 1.7,
        },

        // Step 2: Circle from B & intersections P, Q
        {
          kind: 'circle',
          id: 'circ-B',
          center: B,
          r,
          step: 2,
          style: 'construction',
          width: 1.7,
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 2,
          label: 'P',
          labelOffset: { x: 14, y: -14 },
          style: 'violet',
          radius: 5.5,
        },
        {
          kind: 'point',
          id: 'pt-Q',
          p: Q,
          step: 2,
          label: 'Q',
          labelOffset: { x: 14, y: 14 },
          style: 'violet',
          radius: 5.5,
        },

        // Step 3: Rhombus APBQ + line PQ + midpoint F + right angle
        {
          kind: 'polygon',
          id: 'rhomb-APBQ',
          points: [A, P, B, Q],
          step: 3,
          style: 'gold',
          dashed: true,
          width: 1.7,
          fill: 'rgba(217, 119, 6, 0.08)',
        },
        {
          kind: 'line',
          id: 'line-PQ',
          a: P,
          b: Q,
          step: 3,
          style: 'emerald',
          width: 2.6,
        },
        {
          kind: 'rightAngle',
          id: 'ra-F',
          vertex: F,
          p1: B,
          p2: P,
          size: 14,
          step: 3,
          style: 'crimson',
        },
        {
          kind: 'segment',
          id: 'seg-AF-tick',
          a: A,
          b: F,
          step: 3,
          style: 'primary',
          width: 3,
          ticks: 1,
        },
        {
          kind: 'segment',
          id: 'seg-FB-tick',
          a: F,
          b: B,
          step: 3,
          style: 'primary',
          width: 3,
          ticks: 1,
        },
        {
          kind: 'point',
          id: 'pt-F',
          p: F,
          step: 3,
          label: 'F',
          labelOffset: { x: -16, y: -14 },
          style: 'emerald',
          radius: 6,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'AF hossz', value: fmt(dist(A, F) * unitScale), accent: 'blue' },
          { label: 'FB hossz', value: fmt(dist(F, B) * unitScale), accent: 'blue', note: '= AF' },
          { label: 'PA = PB = r', value: fmt(r * unitScale), accent: 'gold' },
          { label: '∠PFB szög', value: '90,0°', accent: 'emerald' },
        ],
      }
    },
    proofIntro:
      'Miért biztos, hogy a $PQ$ egyenes egyszerre felezi az $AB$ szakaszt és merőleges is rá? Nézd meg a négy egyenlő oldalú $APBQ$ négyszöget!',
    proofSteps: [
      {
        title: '1. Az APBQ négyszög rombusz',
        explanation:
          'Mivel mindkét kört ugyanazzal az $r$ sugárral rajzoltuk, $P$ és $Q$ is pontosan $r$ távolságra van $A$-tól és $B$-től is:',
        math: 'AP = PB = BQ = QA = r',
        relatedStep: 3,
      },
      {
        title: '2. A rombusz átlóinak tulajdonsága',
        explanation:
          'Minden rombusz átlói ($AB$ és $PQ$) merőlegesen felezik egymást. Tehát $F$ az $AB$ felezőpontja, és $PQ \\perp AB$.',
        math: 'AF = FB \\quad \\text{és} \\quad PQ \\perp AB',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'A szakaszfelező merőleges minden pontja egyenlő távolságra van $A$-tól és $B$-től — ez a pontok mértani helye!',
    funFacts: [
      {
        title: 'Voronoi-cellák alapja',
        body: 'Ha két kávézó (A és B) között meg akarod húzni a határvonalat, hogy melyikhez vagy közelebb, az a határvonal pontosan a szakaszfelező merőleges!',
      },
    ],
    tryItPrompts: [
      'Állítsd a körzőnyílás csúszkát 55%-ról 95%-ra: elmozdul-e az F felezőpont?',
    ],
    quiz: [
      {
        question: 'Miért kell a körzőnyílásnak nagyobbnak lennie az AB szakasz felénél?',
        options: [
          'Különben a két kör nem metszi egymást két pontban',
          'Különben a szög nem 90°, hanem 60° lesz',
          'Csak esztétikai okokból',
          'Nem kell nagyobbnak lennie',
        ],
        correctIndex: 0,
        explanation: 'Ha r < AB/2, a két kör egyáltalán nem éri el egymást; ha r = AB/2, csak egyetlen pontban érintkeznek, ami nem jelöl ki egyenest.',
      },
    ],
  },

  // =========================================================================
  // 4.2 SZABÁLYOS HATSZÖG SZERKESZTÉSE KÖRBE
  // =========================================================================
  {
    id: 'regular-hexagon',
    categoryId: 'constructions',
    title: 'Szabályos hatszög és háromszög körbe',
    shortTitle: 'Szabályos hatszög',
    subtitle: 'A kör sugara pontosan hatszor mérhető fel a körvonalra — egyetlen körzőnyílással!',
    difficulty: 'Alap',
    durationMin: 4,
    summary:
      'A legelső igazi „varázslat” körzővel: anélkül, hogy átállítanád a körző nyílását, pontosan 6 lépésben érsz körbe a körön, megalkotva a szabályos hatszöget és a szabályos háromszöget.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 350, y: 215 },
      V0: { x: 515, y: 215 },
    },
    controlPoints: [
      {
        id: 'V0',
        label: 'A',
        hint: 'Húzd az A pontot a kör sugarának vagy elforgatásának megváltoztatásához!',
        constrain: (p, pts) => {
          const O = pts.O
          const d = dist(p, O)
          const r = clamp(d, 75, 178)
          const dir = d < 1e-4 ? { x: 1, y: 0 } : norm(sub(p, O))
          return add(O, scale(dir, r))
        },
      },
    ],
    steps: [
      {
        title: 'Az O középpontú, r sugarú kör',
        description:
          'Megrajzolunk egy $O$ középpontú, $r$ sugarú kört, és kijelölünk rajta egy tetszőleges $A$ kezdőpontot. A körző nyílását ezután **nem változtatjuk meg**!',
        math: 'OA = r',
      },
      {
        title: 'Első lépés: egyenlő oldalú háromszög (60°)',
        description:
          'Az $A$ pontból $r$ sugárral körívet húzunk a körre: megkapjuk $B$-t. Mivel $OA = OB = AB = r$, az $OAB$ háromszög szabályos, így a középponti szög pontosan $60^\\circ$!',
        math: 'OA = OB = AB = r \\;\\Longrightarrow\\; \\angle AOB = 60^\\circ',
      },
      {
        title: 'Körbelépés r sugárral (6 × 60° = 360°)',
        description:
          'Továbbmérve az $r$ nyílást $B$-ből $C$-be, majd $D, E, F$ pontokba, a hatodik lépésnél hajszálpontosan visszaérünk az $A$ kezdőpontba!',
        math: '6 \\cdot 60^\\circ = 360^\\circ',
      },
      {
        title: 'Szabályos hatszög és (minden második csúcsból) szabályos háromszög',
        description:
          'A hat pontot összekötve megkapjuk a szabályos hatszöget, minden második csúcsot ($A, C, E$) összekötve pedig egy körbe írt szabályos háromszöget!',
        math: 'K_{\\text{hatszög}} = 6r, \\qquad a_{\\triangle} = \\sqrt{3}\\,r',
      },
    ],
    buildScene: (pts) => {
      const O = pts.O
      const V0 = pts.V0
      const R = dist(O, V0)
      const V = Array.from({ length: 6 }, (_, k) => rotate(V0, O, (k * Math.PI) / 3))
      const labels = ['A', 'B', 'C', 'D', 'E', 'F']
      const out = (p: Vec2): Vec2 => scale(norm(sub(p, O)), 20)
      const unitScale = 10 / 165

      const elements: SceneElement[] = [
        // Step 0: Base circle + O + A
        {
          kind: 'circle',
          id: 'hex-circ',
          center: O,
          r: R,
          step: 0,
          style: 'primary',
          width: 2.2,
        },
        {
          kind: 'segment',
          id: 'rad-OA',
          a: O,
          b: V[0],
          step: 0,
          style: 'gold',
          width: 2.3,
          label: `r = ${fmt(R * unitScale)}`,
          labelOffset: scale(perpCCW(norm(sub(V[0], O))), 15),
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: 'O',
          labelOffset: { x: -12, y: 16 },
          style: 'primary',
          radius: 4.5,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: V[0],
          step: 0,
          label: 'A',
          labelOffset: out(V[0]),
          style: 'crimson',
          draggableId: 'V0',
        },

        // Step 1: First arc from A -> B, equilateral triangle OAB
        {
          kind: 'arc',
          id: 'arc-step1',
          center: V[0],
          r: R,
          startAngle: angleOf(V[0], V[1]) - 0.35,
          endAngle: angleOf(V[0], V[1]) + 0.35,
          ccw: false,
          step: 1,
          style: 'construction',
          width: 2,
        },
        {
          kind: 'polygon',
          id: 'tri-OAB',
          points: [O, V[0], V[1]],
          step: 1,
          style: 'gold',
          width: 2.2,
          fill: 'rgba(217, 119, 6, 0.16)',
        },
        {
          kind: 'angleArc',
          id: 'ang-60',
          vertex: O,
          p1: V[0],
          p2: V[1],
          r: 32,
          step: 1,
          label: '60°',
          style: 'gold',
        },
        {
          kind: 'point',
          id: 'pt-B',
          p: V[1],
          step: 1,
          label: 'B',
          labelOffset: out(V[1]),
          style: 'gold',
        },

        // Step 2: Remaining compass marks C, D, E, F & radii
        ...[1, 2, 3, 4, 5].map((i) => ({
          kind: 'arc' as const,
          id: `arc-step2-${i}`,
          center: V[i],
          r: R,
          startAngle: angleOf(V[i], V[(i + 1) % 6]) - 0.3,
          endAngle: angleOf(V[i], V[(i + 1) % 6]) + 0.3,
          ccw: false,
          step: 2,
          style: 'construction' as const,
          width: 1.8,
        })),
        ...[2, 3, 4, 5].map((i) => ({
          kind: 'segment' as const,
          id: `rad-${i}`,
          a: O,
          b: V[i],
          step: 2,
          style: 'muted' as const,
          dashed: true,
          width: 1.3,
        })),
        ...[2, 3, 4, 5].map((i) => ({
          kind: 'point' as const,
          id: `pt-${labels[i]}`,
          p: V[i],
          step: 2,
          label: labels[i],
          labelOffset: out(V[i]),
          style: 'primary' as const,
        })),

        // Step 3: Full Hexagon + Inscribed Equilateral Triangle ACE
        {
          kind: 'polygon',
          id: 'poly-hex',
          points: V,
          step: 3,
          style: 'primary',
          width: 2.8,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'polygon',
          id: 'poly-tri-ACE',
          points: [V[0], V[2], V[4]],
          step: 3,
          style: 'emerald',
          width: 2.4,
          dashed: true,
          fill: 'rgba(5, 150, 105, 0.1)',
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Kör sugara (r)', value: fmt(R * unitScale), accent: 'gold' },
          { label: 'Hatszög oldala', value: fmt(dist(V[0], V[1]) * unitScale), accent: 'blue', note: '= r' },
          { label: 'Hatszög kerülete', value: fmt(6 * R * unitScale), accent: 'blue', note: '= 6r' },
          { label: 'Belső háromszög oldala', value: fmt(dist(V[0], V[2]) * unitScale), accent: 'emerald', note: '= √3·r' },
        ],
      }
    },
    proofIntro:
      'Miért éri el pontosan hat lépésben a körző a kiindulópontot — nem többel és nem kevesebbel?',
    proofSteps: [
      {
        title: '1. Egyenlő oldalú rész-háromszögek',
        explanation:
          'Minden lépésnél $O$-tól $r$ távolságra lévő két pont közötti húr hossza is $r$. Így az $OAB$ háromszög mindhárom oldala $r$, vagyis szabályos háromszög!',
        math: 'OA = OB = AB = r',
        relatedStep: 1,
      },
      {
        title: '2. A 360° pontos osztása',
        explanation:
          'A szabályos háromszög minden szöge $60^\\circ$. Mivel a teljes kör középponti szöge $360^\\circ$, pontosan $\\frac{360^\\circ}{60^\\circ} = 6$ ilyen háromszög fér el hézagmentesen a körben.',
        math: '6 \\times 60^\\circ = 360^\\circ',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Minden csúcs ugyanakkora ívre van a szomszédjától, és a hatszög kerülete pontosan $6r$ — innen is látszik azonnal, hogy $\\pi = \\frac{K_{\\text{kör}}}{2r} > \\frac{6r}{2r} = 3$!',
    funFacts: [
      {
        title: 'A méhsejtek titka',
        body: 'A szabályos hatszög a leghatékonyabb síkkitöltő alakzat: adott területet ezzel a legkisebb kerülettel (vagyis a legkevesebb viasszal) lehet körülhatárolni!',
      },
    ],
    tryItPrompts: [
      'Forgasd körbe és méretezd át az A pontot! Figyeld meg, hogy a hatszög kerülete mindig pontosan hatszorosa a sugárnak.',
    ],
    quiz: [
      {
        question: 'Mekkora egy szabályos hatszög egy belső szöge?',
        options: ['60°', '90°', '108°', '120°'],
        correctIndex: 3,
        explanation: 'A hatszög két 60°-os egyenlő oldalú háromszög találkozásánál 60° + 60° = 120°-os belső szöget alkot.',
      },
    ],
  },
]
