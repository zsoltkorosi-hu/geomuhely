import {
  add,
  angleBetweenDeg,
  clampPoint,
  dist,
  fmt,
  norm,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

export const NAT_BOOKEND_LESSONS: Lesson[] = [
  // =========================================================================
  // 5–6. ÉVFOLYAM: A HÁROMSZÖG BELSŐ SZÖGEINEK ÖSSZEGE (180°)
  // =========================================================================
  {
    id: 'triangle-angle-sum',
    categoryId: 'grade-5-6',
    title: 'A háromszög belső szögeinek összege (180°)',
    shortTitle: 'Háromszög szögösszege (180°)',
    subtitle: 'Miért mindig pontosan 180° bármely háromszög három szögének összege?',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Húzd bármilyen alakúra a háromszöget — hegyes, tompa vagy lapos! A C csúcson át húzott párhuzamos egyenes váltószögekkel azonnal megmutatja, hogy α + β + γ mindig egy egyenesszöget (180°) ad ki.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 140, y: 335 },
      B: { x: 560, y: 335 },
      C: { x: 295, y: 125 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A csúcsot a háromszög átalakításához!',
        constrain: (p, pts) => clampPoint(p, 75, Math.min(460, pts.B.x - 110), 210, 380),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B csúcsot!',
        constrain: (p, pts) => clampPoint(p, Math.max(240, pts.A.x + 110), 625, 210, 380),
      },
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C csúcsot bármerre — a három szög összege sosem változik!',
        constrain: (p, pts) => clampPoint(p, 110, 590, 65, Math.min(pts.A.y, pts.B.y) - 55),
      },
    ],
    steps: [
      {
        title: 'Tetszőleges ABC háromszög és belső szögei',
        description:
          'Veszünk egy tetszőleges $ABC$ háromszöget, amelynek belső szögei $\\alpha$ (az $A$-nál), $\\beta$ (a $B$-nél) és $\\gamma$ (a $C$-nél). Húzd szabadon a piros csúcsokat!',
        math: '\\alpha + \\beta + \\gamma = ?',
        tip: 'Figyeld a mérési sávot: hiába változik α, β és γ külön-külön, az összegük kőbe vésve 180,0° marad!',
      },
      {
        title: 'Párhuzamos egyenes a C csúcson át (e ∥ AB)',
        description:
          'A bizonyítás kulcsa egyetlen segédvonal: húzzunk a $C$ csúcson keresztül az $AB$ alappal párhuzamos $e$ egyenest!',
        math: 'e \\parallel AB, \\quad C \\in e',
      },
      {
        title: 'Váltószögek megjelenése a C csúcsnál',
        description:
          'Mivel $e \\parallel AB$, az $AC$ szelő két oldalán fekvő váltószögek egyenlők (mindkettő $\\alpha$ — arany), és a $BC$ szelő váltószögei is egyenlők (mindkettő $\\beta$ — smaragd)!',
        math: '\\alpha’ = \\alpha, \\qquad \\beta’ = \\beta',
      },
      {
        title: 'Egyenesszög: α + γ + β = 180°!',
        description:
          'A $C$ csúcsnál az $e$ egyenes alatt pontosan a három szög ($\\alpha$, $\\gamma$, $\\beta$) sorakozik hézagmentesen egymás mellett — márpedig egy egyenes mentén a szög mindig egyenesszög, azaz $180^\\circ$!',
        math: '\\alpha + \\gamma + \\beta = 180^\\circ',
      },
    ],
    buildScene: (pts) => {
      const { A, B, C } = pts
      const dirAB = norm(sub(B, A))
      const eLeft = add(C, scale(dirAB, -240))
      const eRight = add(C, scale(dirAB, 240))

      const alpha = angleBetweenDeg(A, B, C)
      const beta = angleBetweenDeg(B, A, C)
      const gamma = angleBetweenDeg(C, A, B)

      const elements: SceneElement[] = [
        // Step 0: Triangle ABC and its 3 interior angles
        {
          kind: 'polygon',
          id: 'tri-sum',
          points: [A, B, C],
          step: 0,
          style: 'primary',
          width: 2.6,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'angleArc',
          id: 'ang-A',
          vertex: A,
          p1: B,
          p2: C,
          r: 34,
          step: 0,
          label: `α`,
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-B',
          vertex: B,
          p1: A,
          p2: C,
          r: 34,
          step: 0,
          label: `β`,
          style: 'emerald',
        },
        {
          kind: 'angleArc',
          id: 'ang-C',
          vertex: C,
          p1: A,
          p2: B,
          r: 36,
          step: 0,
          label: `γ`,
          style: 'primary',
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
          labelOffset: { x: 0, y: -22 },
          style: 'crimson',
          draggableId: 'C',
        },

        // Step 1: Parallel line e through C
        {
          kind: 'line',
          id: 'line-par-e',
          a: eLeft,
          b: eRight,
          step: 1,
          style: 'violet',
          dashed: true,
          width: 2.2,
        },
        {
          kind: 'text',
          id: 'lbl-par',
          p: add(eRight, { x: -45, y: -16 }),
          text: 'e ∥ AB',
          step: 1,
          style: 'violet',
          size: 13,
        },

        // Step 2: Alternate interior angles alpha' and beta' at C
        {
          kind: 'angleArc',
          id: 'ang-C-alpha',
          vertex: C,
          p1: eLeft,
          p2: A,
          r: 36,
          step: 2,
          label: 'α',
          style: 'gold',
        },
        {
          kind: 'angleArc',
          id: 'ang-C-beta',
          vertex: C,
          p1: B,
          p2: eRight,
          r: 36,
          step: 2,
          label: 'β',
          style: 'emerald',
        },

        // Step 3: Emphasize straight line segment at C
        {
          kind: 'segment',
          id: 'seg-straight',
          a: add(C, scale(dirAB, -90)),
          b: add(C, scale(dirAB, 90)),
          step: 3,
          style: 'violet',
          width: 3,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'α szög (A)', value: `${fmt(alpha, 1)}°`, accent: 'gold' },
          { label: 'β szög (B)', value: `${fmt(beta, 1)}°`, accent: 'emerald' },
          { label: 'γ szög (C)', value: `${fmt(gamma, 1)}°`, accent: 'blue' },
          {
            label: 'α + β + γ összeg',
            value: `${fmt(alpha + beta + gamma, 1)}°`,
            accent: 'violet',
            note: 'Mindig 180°!',
          },
        ],
      }
    },
    proofIntro:
      'Már 5–6. osztályban papírháromszög sarkainak letépésével is kipróbáljuk ezt a tételt — a párhuzamos egyenes pedig megmutatja, miért igaz kivétel nélkül minden síkbeli háromszögre!',
    proofSteps: [
      {
        title: '1. Párhuzamos egyenes felvétele',
        explanation:
          'Húzzuk meg a $C$ csúcson át az $AB$ oldallal párhuzamos $e$ egyenest! Eukleidész párhuzamossági axiómája szerint pontosan egy ilyen egyenes létezik.',
        math: 'e \\parallel AB',
        relatedStep: 1,
      },
      {
        title: '2. Váltószögek egyenlősége',
        explanation:
          'Párhuzamos egyeneseket egy harmadik egyenessel elmetsszük, a váltószögek egyenlők. Ezért az $AC$ oldalnál megjelenik $\\alpha$, a $BC$ oldalnál pedig $\\beta$ a $C$ csúcs mellett!',
        relatedStep: 2,
      },
      {
        title: '3. Három szög együtt egyenesszöget alkot',
        explanation:
          'A $C$ csúcsnál az $e$ egyenes egyik oldalán egymáshoz simulva áll $\\alpha$, $\\gamma$ és $\\beta$, így összegük egy egyenesszög:',
        math: '\\alpha + \\beta + \\gamma = 180^\\circ',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'Minden síkbeli háromszög belső szögeinek összege pontosan $180^\\circ$ — ebből az is következik, hogy egy háromszögnek legfeljebb egy derék- vagy tompaszöge lehet!',
    funFacts: [
      {
        title: 'A földgömbön több mint 180°!',
        body: 'Ha az Egyenlítőtől két merőleges hosszúsági körön elindulsz az Északi-sarkig, a Föld gömbfelületén keletkező háromszögnek akár három derékszöge is lehet (90° + 90° + 90° = 270°)! A 180° kifejezetten a sík (euklideszi) geometria sajátossága.',
      },
    ],
    tryItPrompts: [
      'Formálj egy derékszögű háromszöget (az egyik szög legyen 90°)! Mennyi ekkor a másik két szög összege?',
      'Húzd el C-t egészen messze balra, hogy tompaszöget kapj! Mi történik a többi szöggel?',
    ],
    quiz: [
      {
        question: 'Egy háromszög két belső szöge 47° és 68°. Mekkora a harmadik belső szög?',
        options: ['55°', '65°', '75°', '115°'],
        correctIndex: 1,
        explanation: 'Mivel α + β + γ = 180°, a harmadik szög 180° − (47° + 68°) = 180° − 115° = 65°.',
      },
    ],
  },

  // =========================================================================
  // 11–12. ÉVFOLYAM: A KÖR EGYENLETE A KOORDINÁTARENDSZERBEN
  // =========================================================================
  {
    id: 'circle-equation',
    categoryId: 'grade-11-12',
    title: 'A kör egyenlete a koordinátarendszerben',
    shortTitle: 'A kör egyenlete',
    subtitle: 'Hogyan válik a Püthagorasz-tételből a kör algebrai egyenlete: (x − u)² + (y − v)² = r²?',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Húzd a kör O(u; v) középpontját és a körvonal P(x; y) pontját a koordinátarendszerben! Azonnal látod a derékszögű háromszöget, amelynek befogói |x − u| és |y − v|, átfogója pedig az r sugár.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 386, y: 191 }, // (+1, +1) when origin is (350, 227), 36px per unit
      P: { x: 494, y: 119 }, // (+4, +3) -> dx=3, dy=2 -> r = sqrt(13) ≈ 3.61 (or let's use (+5,+4) -> 3-4-5! Wait: 386+4*36=530, 191-3*36=83 -> dx=4, dy=3 -> r=5!)
    },
    controlPoints: [
      {
        id: 'O',
        label: 'O',
        hint: 'Húzd a kör O(u; v) középpontját a koordinátarendszerben!',
        constrain: (p) => {
          // Snap gently to 0.5-unit grid around origin (350, 227) with 36px/unit
          const ox = 350
          const oy = 227
          const step = 18 // 0.5 unit
          const cx = clampPoint(p, 170, 530, 95, 345)
          return {
            x: ox + Math.round((cx.x - ox) / step) * step,
            y: oy + Math.round((cx.y - oy) / step) * step,
          }
        },
      },
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd a P(x; y) pontot a kör sugarának és helyzetének megváltoztatásához!',
        constrain: (p, pts) => {
          const ox = 350
          const oy = 227
          const step = 18
          const cx = clampPoint(p, 90, 610, 47, 389)
          const snapped = {
            x: ox + Math.round((cx.x - ox) / step) * step,
            y: oy + Math.round((cx.y - oy) / step) * step,
          }
          return dist(snapped, pts.O) < 36 ? pts.P : snapped
        },
      },
    ],
    steps: [
      {
        title: 'A derékszögű koordinátarendszer és a kör O(u; v) középpontja',
        description:
          'Veszünk egy derékszögű koordinátarendszert, benne egy $O(u; v)$ középpontú, $r$ sugarú kört. A kör minden olyan $P(x; y)$ pontból áll, amelynek $O$-tól való távolsága pontosan $r$.',
        math: 'd(O, P) = r',
        tip: 'A piros O és P pontok fél-egységenként illeszkednek a rácshoz — próbáld ki a 3–4–5-ös pitagoraszi körsugarú állást!',
      },
      {
        title: 'A vízszintes (x − u) és függőleges (y − v) eltolás',
        description:
          'Bocsássunk segédvonalakat $O$-ból és $P$-ből a tengelyekkel párhuzamosan ($H$ pontig)! A keletkező derékszögű háromszög két befogója pontosan $|x - u|$ és $|y - v|$.',
        math: 'OH = |x - u|, \\qquad HP = |y - v|',
      },
      {
        title: 'Püthagorasz-tétel → A kör egyenlete!',
        description:
          'Az $OHP$ derékszögű háromszögre felírva a Püthagorasz-tételt megkapjuk a koordinátageometria egyik legfontosabb érettségi képletét:',
        math: '(x - u)^2 + (y - v)^2 = r^2',
      },
    ],
    buildScene: (pts) => {
      const origin: Vec2 = { x: 350, y: 227 }
      const unitPx = 36
      const O = pts.O
      const P = pts.P
      const rPx = dist(O, P)
      const H: Vec2 = { x: P.x, y: O.y }

      const u = (O.x - origin.x) / unitPx
      const v = (origin.y - O.y) / unitPx
      const x = (P.x - origin.x) / unitPx
      const y = (origin.y - P.y) / unitPx
      const dx = x - u
      const dy = y - v
      const r = Math.hypot(dx, dy)

      const fmtCoord = (n: number) => {
        const clean = Math.abs(n) < 1e-6 ? 0 : n
        return Number.isInteger(clean) ? String(clean) : fmt(clean, 1)
      }

      const signTerm = (val: number, varName: string) => {
        if (Math.abs(val) < 1e-6) return `${varName}²`
        const absStr = fmtCoord(Math.abs(val))
        return val > 0 ? `(${varName} − ${absStr})²` : `(${varName} + ${absStr})²`
      }

      const eqString = `${signTerm(u, 'x')} + ${signTerm(v, 'y')} = ${fmt(r * r, 2)}`

      // Axis ticks
      const tickElements: SceneElement[] = []
      for (let i = -8; i <= 8; i++) {
        if (i === 0) continue
        const tx = origin.x + i * unitPx
        if (tx > 45 && tx < 655) {
          tickElements.push({
            kind: 'segment',
            id: `xtick-${i}`,
            a: { x: tx, y: origin.y - 4 },
            b: { x: tx, y: origin.y + 4 },
            step: 0,
            style: 'muted',
            width: 1.2,
          })
          if (i % 2 === 0) {
            tickElements.push({
              kind: 'text',
              id: `xlbl-${i}`,
              p: { x: tx, y: origin.y + 15 },
              text: String(i),
              step: 0,
              style: 'muted',
              size: 11,
            })
          }
        }
      }
      for (let j = -5; j <= 5; j++) {
        if (j === 0) continue
        const ty = origin.y - j * unitPx
        if (ty > 30 && ty < 405) {
          tickElements.push({
            kind: 'segment',
            id: `ytick-${j}`,
            a: { x: origin.x - 4, y: ty },
            b: { x: origin.x + 4, y: ty },
            step: 0,
            style: 'muted',
            width: 1.2,
          })
          if (j % 2 === 0) {
            tickElements.push({
              kind: 'text',
              id: `ylbl-${j}`,
              p: { x: origin.x - 15, y: ty },
              text: String(j),
              step: 0,
              style: 'muted',
              size: 11,
            })
          }
        }
      }

      const elements: SceneElement[] = [
        // Step 0: Axes + Circle + O + P
        {
          kind: 'segment',
          id: 'axis-x',
          a: { x: 35, y: origin.y },
          b: { x: 665, y: origin.y },
          step: 0,
          style: 'muted',
          width: 1.7,
        },
        {
          kind: 'segment',
          id: 'axis-y',
          a: { x: origin.x, y: 20 },
          b: { x: origin.x, y: 410 },
          step: 0,
          style: 'muted',
          width: 1.7,
        },
        {
          kind: 'text',
          id: 'lbl-axis-x',
          p: { x: 676, y: origin.y },
          text: 'x',
          step: 0,
          style: 'muted',
          size: 14,
          italic: true,
        },
        {
          kind: 'text',
          id: 'lbl-axis-y',
          p: { x: origin.x + 14, y: 26 },
          text: 'y',
          step: 0,
          style: 'muted',
          size: 14,
          italic: true,
        },
        ...tickElements,
        {
          kind: 'circle',
          id: 'coord-circ',
          center: O,
          r: rPx,
          step: 0,
          style: 'primary',
          width: 2.6,
          fill: 'rgba(37, 99, 235, 0.08)',
        },
        {
          kind: 'point',
          id: 'pt-O',
          p: O,
          step: 0,
          label: `O(${fmtCoord(u)}; ${fmtCoord(v)})`,
          labelOffset: { x: -8, y: 20 },
          style: 'crimson',
          draggableId: 'O',
        },
        {
          kind: 'point',
          id: 'pt-P',
          p: P,
          step: 0,
          label: `P(${fmtCoord(x)}; ${fmtCoord(y)})`,
          labelOffset: { x: 14, y: -18 },
          style: 'crimson',
          draggableId: 'P',
        },

        // Step 1: Legs (x-u) and (y-v) + right angle
        ...(Math.abs(P.x - O.x) > 4 && Math.abs(P.y - O.y) > 4
          ? [
              {
                kind: 'polygon' as const,
                id: 'tri-OHP',
                points: [O, H, P],
                step: 1,
                style: 'gold' as const,
                width: 0,
                fill: 'rgba(217, 119, 6, 0.13)',
              },
              {
                kind: 'rightAngle' as const,
                id: 'ra-H',
                vertex: H,
                p1: O,
                p2: P,
                size: 12,
                step: 1,
                style: 'crimson' as const,
              },
            ]
          : []),
        {
          kind: 'segment',
          id: 'seg-dx',
          a: O,
          b: H,
          step: 1,
          style: 'gold',
          width: 3,
          label: `x−u = ${fmtCoord(dx)}`,
          labelOffset: { x: 0, y: dy >= 0 ? 18 : -18 },
        },
        {
          kind: 'segment',
          id: 'seg-dy',
          a: H,
          b: P,
          step: 1,
          style: 'emerald',
          width: 3,
          label: `y−v = ${fmtCoord(dy)}`,
          labelOffset: { x: dx >= 0 ? 44 : -44, y: 0 },
        },

        // Step 2: Radius hypotenuse r
        {
          kind: 'segment',
          id: 'seg-r',
          a: O,
          b: P,
          step: 2,
          style: 'violet',
          width: 3,
          label: `r = ${fmt(r, 2)}`,
          labelOffset: { x: -24, y: -14 },
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Középpont O(u; v)', value: `(${fmtCoord(u)}; ${fmtCoord(v)})`, accent: 'crimson' },
          { label: 'Sugár (r)', value: fmt(r, 2), accent: 'violet' },
          { label: '(x − u)²', value: fmt(dx * dx, 2), accent: 'gold' },
          { label: '(y − v)²', value: fmt(dy * dy, 2), accent: 'emerald' },
          { label: 'Kör egyenlete', value: eqString, accent: 'blue' },
        ],
      }
    },
    proofIntro:
      'A koordinátageometria nagy ereje, hogy geometriai alakzatokat algebrai egyenletekké fordít le — a kör egyenlete pedig szó szerint egy koordinátákba öltöztetett Püthagorasz-tétel!',
    proofSteps: [
      {
        title: '1. Két pont távolsága a síkban',
        explanation:
          'Az $O(u; v)$ és $P(x; y)$ pontok vízszintes eltérése $|x - u|$, függőleges eltérése $|y - v|$. A $H(x; v)$ segédponttal alkotott $OHP$ háromszög derékszögű:',
        math: 'OP^2 = (x - u)^2 + (y - v)^2',
        relatedStep: 1,
      },
      {
        title: '2. A kör definíciójának beírása',
        explanation:
          'A $P(x; y)$ pont pontosan akkor van rajta az $O$ középpontú, $r$ sugarú körön, ha $OP = r$, azaz $OP^2 = r^2$:',
        math: '(x - u)^2 + (y - v)^2 = r^2',
        relatedStep: 2,
      },
      {
        title: '3. Figyelj az előjelekre! (Érettségi tipp)',
        explanation:
          'Ha a középpont pl. $O(-2; 3)$, akkor $x - (-2) = x + 2$ lesz! A zárójelben mindig az **ellentett előjelű** koordinátát látjuk.',
        math: 'O(-2; 3),\\; r = 5 \\;\\Longrightarrow\\; (x + 2)^2 + (y - 3)^2 = 25',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Minden kör egyértelműen leírható az $(x - u)^2 + (y - v)^2 = r^2$ egyenlettel — az érettségi feladatokban innen azonnal leolvasható a középpont $(u; v)$ és a sugár $r = \\sqrt{r^2}$!',
    funFacts: [
      {
        title: 'René Descartes zseniális hídja',
        body: 'A 17. században Descartes kötötte össze a geometriát és az algebrát a koordinátarendszerrel — ma minden számítógépes játék, 3D grafika és GPS-navigáció ezen az ötleten működik!',
      },
    ],
    tryItPrompts: [
      'Húzd O-t az origóba (0; 0), P-t pedig a (3; 4) pontba! Mit kapsz a kör egyenletére?',
      'Húzd O-t negatív koordinátákra (balra le)! Figyeld meg, hogyan vált + előjelre a kör egyenlete!',
    ],
    quiz: [
      {
        question: 'Mi az O középpontja és r sugara az (x + 3)² + (y − 5)² = 16 egyenletű körnek?',
        options: [
          'O(3; −5), r = 16',
          'O(−3; 5), r = 4',
          'O(−3; 5), r = 16',
          'O(3; 5), r = 4',
        ],
        correctIndex: 1,
        explanation: 'A zárójelekben az ellentett előjel áll (u = −3, v = 5), a jobb oldalon pedig r² = 16, tehát r = √16 = 4.',
      },
    ],
  },
]
