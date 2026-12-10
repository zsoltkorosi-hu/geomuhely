import {
  clamp,
  clampPoint,
  dist,
  fmt,
  lerp,
  norm,
  perpCCW,
  scale,
  sub,
} from '../../geometry/math'
import type { Lesson, SceneElement } from '../../types/geometry'

export const SIMILARITY_LESSONS: Lesson[] = [
  // =========================================================================
  // 5.1 PÁRHUZAMOS SZELŐK TÉTELE
  // =========================================================================
  {
    id: 'parallel-intercepts',
    categoryId: 'similarity',
    title: 'Párhuzamos szelők tétele és szakaszosztás',
    shortTitle: 'Párhuzamos szelők tétele',
    subtitle: 'Ha egy szög szárait párhuzamos egyenesekkel metsszük el, a keletkező szakaszok aránya megegyezik',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Mozgasd a szög szárait és a párhuzamos szelők helyzetét! Látni fogod, hogy az arányok minden állásban azonosak — sőt, a csúszkával azt is kipróbálhatod, hogyan osztunk fel egy szakaszt n egyenlő részre.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      O: { x: 105, y: 290 },
      B: { x: 565, y: 120 },
      B2: { x: 585, y: 345 },
    },
    controlPoints: [
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot a felső szög-szár irányának és hosszának módosításához!',
        constrain: (p, pts) => clampPoint(p, pts.O.x + 160, 645, 55, pts.O.y - 35),
      },
      {
        id: 'B2',
        label: "B'",
        hint: 'Húzd a B’ pontot az alsó szög-szár irányának változtatásához!',
        constrain: (p, pts) => clampPoint(p, pts.O.x + 160, 645, pts.O.y + 15, 385),
      },
    ],
    extraSlider: {
      label: 'Egyenlő részek száma (n) / A helyzet',
      min: 2,
      max: 6,
      step: 1,
      defaultValue: 3,
      formatValue: (v) => `${v} egyenlő rész (1/${v})`,
    },
    steps: [
      {
        title: 'Két egyenes (szögszár) az O csúcsból',
        description:
          'Induljunk ki egy $O$ csúcsú szögből! Az egyik száron fekszik a $B$ pont, a másikon pedig a $B’$ pont. Húzd szabadon mindkettőt!',
      },
      {
        title: 'Párhuzamos szelők: AA’ ∥ BB’',
        description:
          'A $B$ és $B’$ pontokat összekötő egyenessel párhuzamost húzunk az $A$ ponton át, amely a másik szárat $A’$-ben metszi. Az $OAA’$ és $OBB’$ háromszögek szögei egyállásúak, tehát **hasonlóak**!',
        math: '\\triangle OAA’ \\sim \\triangle OBB’',
      },
      {
        title: 'A párhuzamos szelők aránypárjai',
        description:
          'A hasonlóság miatt a két szögszáron levágott szakaszok aránya pontosan megegyezik a párhuzamos szakaszok arányával is:',
        math: '\\frac{OA}{OB} = \\frac{OA’}{OB’} = \\frac{AA’}{BB’}',
      },
      {
        title: 'Gyakorlati alkalmazás: szakasz felosztása n egyenlő részre',
        description:
          'Húzd a lenti csúszkát $n = 2..6$ között! Ha az alsó segédszárra körzővel $n$ egyenlő szakaszt mérünk fel, majd az utolsót összekötjük $B$-vel és párhuzamosokat húzunk, az $OB$ szakasz pontosan $n$ egyenlő részre oszlik!',
        math: 'OA = \\frac{1}{n} OB',
        tip: 'Még páratlan számokra (pl. 3-ra vagy 5-re) is tűpontosan felosztható így bármilyen szakasz mérés nélkül!',
      },
    ],
    buildScene: (pts, nParts) => {
      const O = pts.O
      const B = pts.B
      const B2 = pts.B2
      const n = clamp(Math.round(nParts), 2, 6)

      // A is at 1/n along OB (or let's make A at k/n; actually let's highlight 1/n for first parallel and show all n-1 parallels on step 3!)
      // Wait: for step 1-2, placing A at (n-1)/n or 2/n looks super balanced! Let's place A at 1/n if n=2, or Math.floor(n/2)/n?
      // Better: A is at 1/n so step 3's "1/n" matches directly, OR A is at (n-1)/n? Let's check: when n=3, 1/3 is nice and clear (OA/OB = 0.333), when n=5, 2/5 = 0.400. Actually making A always be the k=1 (or k=Math.ceil(n/2)) division: if A is always the 2nd tick (or 1st tick when n=2), wait — if A is always at t = 1/n, at n=6 it's close to O. Let's make A at t = 2/n (for n>=3) or 1/2 (for n=2), and label it clearly `k/n`! Even simpler: let's put A at t = (n - 1) / n? No, let's put A at `t = Math.max(1, Math.floor(n / 2)) / n` -> for n=2: 1/2, n=3: 1/3, n=4: 2/4, n=5: 2/5, n=6: 3/6! Actually n=3 -> 1/3 is super clear (ratio 1:3)! Let's use `k = 1` for n=2,3 and `k = 2` for n=4,5,6 so labels never crowd!
      const k = n <= 3 ? 1 : 2
      const tA = k / n
      const A = lerp(O, B, tA)
      const A2 = lerp(O, B2, tA)

      const unitScale = 10 / 480
      const oa = dist(O, A)
      const ob = dist(O, B)
      const oa2 = dist(O, A2)
      const ob2 = dist(O, B2)
      const aa2 = dist(A, A2)
      const bb2 = dist(B, B2)

      const dirOB = norm(sub(B, O))
      const upOB = perpCCW(dirOB)

      const elements: SceneElement[] = [
        // Step 0: Rays OB, OB'
        {
          kind: 'line',
          id: 'ray-OB',
          a: O,
          b: B,
          ray: true,
          step: 0,
          style: 'muted',
          width: 1.5,
        },
        {
          kind: 'line',
          id: 'ray-OB2',
          a: O,
          b: B2,
          ray: true,
          step: 0,
          style: 'muted',
          width: 1.5,
        },
        {
          kind: 'segment',
          id: 'seg-OB',
          a: O,
          b: B,
          step: 0,
          style: 'primary',
          width: 2.8,
        },
        {
          kind: 'segment',
          id: 'seg-OB2',
          a: O,
          b: B2,
          step: 0,
          style: 'primary',
          width: 2.8,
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
          id: 'pt-B',
          p: B,
          step: 0,
          label: 'B',
          labelOffset: { x: 14, y: -16 },
          style: 'crimson',
          draggableId: 'B',
        },
        {
          kind: 'point',
          id: 'pt-B2',
          p: B2,
          step: 0,
          label: "B'",
          labelOffset: { x: 16, y: 14 },
          style: 'crimson',
          draggableId: 'B2',
        },

        // Step 1: Parallel lines AA' and BB'
        {
          kind: 'polygon',
          id: 'tri-OAA',
          points: [O, A, A2],
          step: 1,
          style: 'gold',
          width: 0,
          fill: 'rgba(217, 119, 6, 0.14)',
        },
        {
          kind: 'segment',
          id: 'seg-BB2',
          a: B,
          b: B2,
          step: 1,
          style: 'emerald',
          width: 3,
        },
        {
          kind: 'segment',
          id: 'seg-AA2',
          a: A,
          b: A2,
          step: 1,
          style: 'gold',
          width: 3.4,
        },
        {
          kind: 'point',
          id: 'pt-A',
          p: A,
          step: 1,
          label: 'A',
          labelOffset: scale(upOB, 18),
          style: 'gold',
          radius: 5.5,
        },
        {
          kind: 'point',
          id: 'pt-A2',
          p: A2,
          step: 1,
          label: "A'",
          labelOffset: { x: -4, y: 20 },
          style: 'gold',
          radius: 5.5,
        },

        // Step 2: Highlight proportional segments
        {
          kind: 'segment',
          id: 'seg-OA-hi',
          a: O,
          b: A,
          step: 2,
          style: 'gold',
          width: 4.5,
          label: `OA = ${fmt(oa * unitScale)}`,
          labelOffset: scale(upOB, 20),
        },
        {
          kind: 'angleArc',
          id: 'ang-A-corr',
          vertex: A,
          p1: O,
          p2: A2,
          r: 22,
          step: 2,
          style: 'violet',
        },
        {
          kind: 'angleArc',
          id: 'ang-B-corr',
          vertex: B,
          p1: O,
          p2: B2,
          r: 22,
          step: 2,
          style: 'violet',
        },

        // Step 3: All n equal divisions along OB' projected parallel onto OB
        ...Array.from({ length: n - 1 }, (_, idx) => {
          const i = idx + 1
          const pTop = lerp(O, B, i / n)
          const pBot = lerp(O, B2, i / n)
          return [
            {
              kind: 'segment' as const,
              id: `par-div-${i}`,
              a: pTop,
              b: pBot,
              step: 3,
              style: 'construction' as const,
              width: 1.6,
            },
            {
              kind: 'point' as const,
              id: `pt-top-${i}`,
              p: pTop,
              step: 3,
              style: 'emerald' as const,
              radius: 4.5,
            },
            {
              kind: 'point' as const,
              id: `pt-bot-${i}`,
              p: pBot,
              step: 3,
              style: 'violet' as const,
              radius: 4.5,
            },
          ]
        }).flat(),
      ]

      return {
        elements,
        measurements: [
          { label: 'OA / OB', value: fmt(oa / ob, 4), accent: 'gold', note: `= ${k}/${n}` },
          { label: "OA' / OB'", value: fmt(oa2 / ob2, 4), accent: 'blue', note: `= ${k}/${n}` },
          { label: "AA' / BB'", value: fmt(aa2 / bb2, 4), accent: 'emerald', note: `= ${k}/${n}` },
        ],
      }
    },
    proofIntro:
      'A tétel alapja a háromszögek hasonlósága: két párhuzamos egyenes mindig egyállású (egyenlő) szögeket metsz ki a szög száraiból.',
    proofSteps: [
      {
        title: '1. Egyenlő szögek a párhuzamosság miatt',
        explanation:
          'Mivel $AA’ \\parallel BB’$, a megfelelő egyállású szögek egyenlők: $\\angle OAA’ = \\angle OBB’$ és $\\angle OA’A = \\angle OB’B$, az $O$ csúcsnál lévő szög pedig közös.',
        math: '\\triangle OAA’ \\sim \\triangle OBB’',
        relatedStep: 2,
      },
      {
        title: '2. A hasonló háromszögek oldalainak aránya',
        explanation:
          'Hasonló háromszögekben a megfelelő oldalak aránya megegyezik (ez a hasonlóság $\\lambda$ arányszáma):',
        math: '\\frac{OA}{OB} = \\frac{OA’}{OB’} = \\frac{AA’}{BB’} = \\lambda',
        relatedStep: 2,
      },
      {
        title: '3. Szakaszosztás n egyenlő részre',
        explanation:
          'Ha az alsó segédszárra $n$ darab egyenlő szakaszt mérünk fel ($\\frac{OA’}{OB’} = \\frac{1}{n}, \\frac{2}{n}, \\dots$), akkor a párhuzamos vetítés pontosan ugyanilyen arányban osztja fel az $OB$ szakaszt is!',
        math: '\\frac{OA_k}{OB} = \\frac{k}{n}',
        relatedStep: 3,
      },
    ],
    proofConclusion:
      'A párhuzamos szelők tétele segítségével bármilyen szakaszt mérés nélkül, csupán körzővel és vonalzóval pontosan $n$ egyenlő részre tudunk osztani.',
    funFacts: [
      {
        title: 'A gízai piramis magasságának mérése',
        body: 'Thalész állítólag úgy mérte meg a nagy piramis magasságát, hogy megvárta a pillanatot, amikor egy bot árnyéka pontosan akkora volt, mint maga a bot — a párhuzamos napsugarak miatt ekkor a piramis árnyéka is megegyezett a magasságával!',
      },
    ],
    tryItPrompts: [
      'Állítsd a csúszkát 5-re, majd mozgasd B-t és B’-t! Látod, hogy a három arány (OA/OB, OA’/OB’, AA’/BB’) egyszerre marad pontosan 0,4000?',
    ],
    quiz: [
      {
        question: 'Ha OA = 4 cm, OB = 10 cm és BB’ = 15 cm (AA’ ∥ BB’), mekkora az AA’ szakasz?',
        options: ['4 cm', '6 cm', '7,5 cm', '9 cm'],
        correctIndex: 1,
        explanation: 'Mivel AA’ / BB’ = OA / OB = 4 / 10 = 0,4, ezért AA’ = 0,4 · 15 cm = 6 cm.',
      },
    ],
  },
]
