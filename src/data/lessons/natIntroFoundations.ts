import {
  add,
  angleBetweenDeg,
  clamp,
  cross,
  dist,
  fmt,
  lineLineIntersect,
  mid,
  norm,
  perpCCW,
  projectPointToLine,
  rotate,
  scale,
  sub,
} from '../../engine/math2d'
import type { Lesson, SceneElement, Vec2 } from '../../types/geometry'

/** Draws a crisp vector arrowhead at `tip` pointing along unit vector `dir` */
function arrowSegments(
  idPrefix: string,
  tip: Vec2,
  dir: Vec2,
  step: number,
  style: 'primary' | 'gold' | 'emerald' | 'violet' | 'crimson' | 'muted'
): SceneElement[] {
  const u = norm(dir)
  const n = perpCCW(u)
  const back = sub(tip, scale(u, 13))
  const left = add(back, scale(n, 6.5))
  const right = add(back, scale(n, -6.5))
  return [
    { kind: 'segment', id: `${idPrefix}-l`, a: tip, b: left, step, style, width: 2.5 },
    { kind: 'segment', id: `${idPrefix}-r`, a: tip, b: right, step, style, width: 2.5 },
  ]
}

/** Classifies any angle in [0°, 360°] into the 7 official Hungarian school geometry categories */
export function classifyAngleHu(deg: number): {
  name: string
  rule: string
  accent: 'muted' | 'emerald' | 'crimson' | 'gold' | 'violet' | 'blue'
} {
  if (deg <= 0.5) return { name: 'Nullszög', rule: 'α = 0°', accent: 'muted' }
  if (deg < 89.5) return { name: 'Hegyesszög', rule: '0° < α < 90°', accent: 'emerald' }
  if (deg <= 90.5) return { name: 'Derékszög', rule: 'α = 90°', accent: 'crimson' }
  if (deg < 179.5) return { name: 'Tompaszög', rule: '90° < α < 180°', accent: 'gold' }
  if (deg <= 180.5) return { name: 'Egyenesszög', rule: 'α = 180°', accent: 'violet' }
  if (deg < 359.5) return { name: 'Homorúszög', rule: '180° < α < 360°', accent: 'blue' }
  return { name: 'Teljesszög', rule: 'α = 360°', accent: 'crimson' }
}

export const NAT_INTRO_LESSONS: Lesson[] = [
  // =========================================================================
  // BEVEZETŐ 1: PONT, EGYENES, FÉLEGYENES ÉS SZAKASZ
  // =========================================================================
  {
    id: 'points-lines-segments',
    categoryId: 'grade-intro',
    title: 'Pont, egyenes, félegyenes és szakasz',
    shortTitle: 'Pont, egyenes, félegyenes, szakasz',
    subtitle: 'Mi a különbség a véges szakasz, az egy irányban végtelen félegyenes és a két irányban végtelen egyenes között?',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'A geometria legelső építőkövei! Mozgasd az A, B és P pontokat, és válts nézetet a csúszkával: élőben láthatod, melyiknek van két végpontja, melyiknek egy, és mikor illeszkedik P az egyenesre (P ∈ e)!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      A: { x: 210, y: 245 },
      B: { x: 470, y: 185 },
      P: { x: 350, y: 120 },
    },
    controlPoints: [
      {
        id: 'A',
        label: 'A',
        hint: 'Húzd az A pontot!',
        constrain: (p) => ({ x: clamp(p.x, 90, 320), y: clamp(p.y, 90, 350) }),
      },
      {
        id: 'B',
        label: 'B',
        hint: 'Húzd a B pontot az irány és szakaszhossz megváltoztatásához!',
        constrain: (p) => ({ x: clamp(p.x, 360, 610), y: clamp(p.y, 90, 350) }),
      },
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd a P pontot az egyenesre (illeszkedés: P ∈ e) vagy távolabb tőle!',
        constrain: (p, all) => {
          const clamped = { x: clamp(p.x, 70, 630), y: clamp(p.y, 60, 370) }
          const foot = projectPointToLine(clamped, all.A, all.B)
          // Gentle snap onto line AB when close so students feel P ∈ e!
          if (dist(clamped, foot) < 11) return foot
          return clamped
        },
      },
    ],
    extraSlider: {
      label: 'Kiemelt alapalakzat',
      min: 0,
      max: 3,
      step: 1,
      defaultValue: 0,
      formatValue: (v) =>
        v === 0
          ? 'Mind együtt (összehasonlítás)'
          : v === 1
            ? '1. Csak szakasz (AB)'
            : v === 2
              ? '2. Csak félegyenes ([AB)'
              : '3. Csak egyenes (e = AB)',
    },
    steps: [
      {
        title: 'Pont és szakasz (AB) — Két végpont, mérhető hossz!',
        description:
          'A **pontnak** nincs kiterjedése (nagybetűvel jelöljük: $A, B$). Az $A$ és $B$ pontok közötti legrövidebb egyenes vonal az **$AB$ szakasz**: két végpontja van, és pontos hossza mérhető ($|AB|$).',
        math: 'A, B \\text{ végpontok}, \\qquad F = \\text{felezőpont}, \\qquad |AF| = |FB|',
      },
      {
        title: 'Félegyenes ([AB) — Egy kezdőpont, egy irányban végtelen!',
        description:
          'Ha az $AB$ szakaszt a $B$ ponton túl **végtelenül meghosszabbítjuk**, kapjuk a **félegyenest**. Csak egyetlen kezdőpontja van ($A$), a másik irányba a végtelenbe nyúlik (ezt mutatja a nyíl!).',
        math: '[AB \\text{ félegyenes: } 1\\text{ kezdőpont } (A), \\text{ hossza végtelen } (\\infty)',
      },
      {
        title: 'Egyenes (e) és illeszkedés (P ∈ e vs. P ∉ e)',
        description:
          'Két különböző pont pontosan egy **egyenest** határoz meg ($e$), amely **mindkét irányban végtelen** (nincs végpontja!). Húzd a $P$ pontot a kék vonalra: ha rajta van, **illeszkedik rá** ($P \\in e$), különben $P \\notin e$!',
        math: 'P \\in e \\iff d(P, e) = 0, \\qquad P \\notin e \\iff d(P, e) > 0',
        tip: 'Próbáld a P pontot rátolni az egyenesre — zöld színnel jelzi, amikor pontosan illeszkedik (P ∈ e)!',
      },
    ],
    buildScene: (pts, mode) => {
      const A = pts.A
      const B = pts.B
      const P = pts.P
      const dir = norm(sub(B, A))
      const F = mid(A, B)
      const footP = projectPointToLine(P, A, B)
      const dP = dist(P, footP)
      const isOnLine = dP < 1.5
      const segLenCm = dist(A, B) / 35
      const dPCm = dP / 35

      // Arrow tips well inside viewport
      const rayTip = add(B, scale(dir, 145))
      const lineLeftTip = sub(A, scale(dir, 130))

      const showSeg = mode === 0 || mode === 1
      const showRay = mode === 0 || mode === 2
      const showLine = mode === 0 || mode === 3

      const elements: SceneElement[] = []

      // Step 2: Infinite line (both directions)
      if (showLine) {
        elements.push(
          {
            kind: 'line',
            id: 'full-line',
            a: A,
            b: B,
            step: mode === 3 ? 0 : 2,
            style: 'primary',
            dashed: mode === 0,
            width: mode === 3 ? 2.8 : 2,
          },
          ...arrowSegments('arr-left', lineLeftTip, scale(dir, -1), mode === 3 ? 0 : 2, 'primary'),
          ...arrowSegments('arr-right-line', rayTip, dir, mode === 3 ? 0 : 2, 'primary'),
          {
            kind: 'text',
            id: 'lbl-e',
            p: add(lineLeftTip, { x: 0, y: -22 }),
            text: 'e egyenes (← ∞ →)',
            step: mode === 3 ? 0 : 2,
            style: 'primary',
            size: 12.5,
            italic: true,
          }
        )
      }

      // Step 1: Ray [AB (one direction)
      if (showRay) {
        elements.push(
          {
            kind: 'line',
            id: 'ray-ab',
            a: A,
            b: B,
            ray: true,
            step: mode === 2 ? 0 : 1,
            style: 'violet',
            width: mode === 2 ? 3.2 : 2.3,
          },
          ...arrowSegments('arr-ray', rayTip, dir, mode === 2 ? 0 : 1, 'violet'),
          {
            kind: 'text',
            id: 'lbl-ray',
            p: add(rayTip, { x: -18, y: 24 }),
            text: '[AB félegyenes (→ ∞)',
            step: mode === 2 ? 0 : 1,
            style: 'violet',
            size: 12,
          }
        )
      }

      // Step 0: Bounded segment AB & midpoint F
      if (showSeg) {
        elements.push(
          {
            kind: 'segment',
            id: 'seg-ab',
            a: A,
            b: B,
            step: 0,
            style: 'gold',
            width: 4,
            label: `|AB| = ${fmt(segLenCm, 1)} cm`,
            labelOffset: { x: 0, y: 24 },
          },
          {
            kind: 'point',
            id: 'pt-f',
            p: F,
            label: 'F',
            step: 0,
            style: 'gold',
            radius: 4,
            labelOffset: { x: 0, y: -16 },
          }
        )
      }

      // Step 2: Point P distance / incidence check (P ∈ e or P ∉ e)
      if (!isOnLine) {
        elements.push(
          {
            kind: 'segment',
            id: 'dist-p',
            a: P,
            b: footP,
            step: 2,
            style: 'crimson',
            dashed: true,
            width: 1.9,
            label: `d = ${fmt(dPCm, 1)} cm`,
            labelOffset: { x: 40, y: 0 },
          },
          {
            kind: 'rightAngle',
            id: 'ra-p',
            vertex: footP,
            p1: B,
            p2: P,
            step: 2,
            style: 'crimson',
            size: 11,
          }
        )
      }

      elements.push(
        {
          kind: 'text',
          id: 'txt-incidence',
          p: { x: P.x, y: P.y - 30 },
          text: isOnLine ? 'P ∈ e (illeszkedik!)' : 'P ∉ e (külső pont)',
          step: 2,
          style: isOnLine ? 'emerald' : 'crimson',
          size: 13,
        },
        {
          kind: 'point',
          id: 'pt-a',
          p: A,
          label: 'A',
          step: 0,
          style: 'crimson',
          draggableId: 'A',
          labelOffset: { x: -16, y: 18 },
        },
        {
          kind: 'point',
          id: 'pt-b',
          p: B,
          label: 'B',
          step: 0,
          style: 'crimson',
          draggableId: 'B',
          labelOffset: { x: 16, y: 18 },
        },
        {
          kind: 'point',
          id: 'pt-p',
          p: P,
          label: 'P',
          step: 2,
          style: isOnLine ? 'emerald' : 'crimson',
          draggableId: 'P',
          labelOffset: { x: 16, y: -6 },
        }
      )

      return {
        elements,
        measurements: [
          { label: 'Szakasz hossza |AB|', value: `${fmt(segLenCm, 1)} cm`, accent: 'gold' },
          { label: 'Végpontok (Szakasz / Fél. / Egy.)', value: '2 / 1 / 0', accent: 'violet' },
          { label: 'P helyzete', value: isOnLine ? 'P ∈ e (illeszkedik)' : 'P ∉ e (külső)', accent: isOnLine ? 'emerald' : 'blue' },
          { label: 'P távolsága e-től', value: `${fmt(dPCm, 1)} cm`, accent: 'blue' },
        ],
      }
    },
    proofIntro: 'Eukleidész Elemek című művének legelső alapfogalmai: minden geometriai alakzat pontok halmaza.',
    proofSteps: [
      {
        title: '1. Két pont egyértelműen meghatároz egy egyenest',
        explanation: 'Bármely két különböző $A$ és $B$ ponton át pontosan egy egyenes húzható (Eukleidész 1. axiómája).',
        math: 'A \\neq B \\implies \\exists!\\, e:\\; A \\in e \\text{ és } B \\in e',
        relatedStep: 2,
      },
      {
        title: '2. Végpontok száma és hosszúság',
        explanation: 'A szakasznak $2$ végpontja és véges hossza van; a félegyenesnek $1$ kezdőpontja van és végtelen; az egyenesnek $0$ végpontja van és mindkét irányban végtelen.',
        math: '\\text{Szakasz } (|AB| < \\infty) \\subset \\text{Félegyenes } ([AB) \\subset \\text{Egyenes } (e)',
        relatedStep: 1,
      },
    ],
    proofConclusion: 'Egy pont egyenestől való távolsága mindig a pontból az egyenesre bocsátott **merőleges** szakasz hossza — ez a legrövidebb út!',
    funFacts: [
      {
        title: 'Hány pont van egy 1 cm-es szakaszon?',
        body: 'Végtelen sok! Bármely két pont között mindig van egy felezőpont, így egyetlen milliméteren is végtelen sok geometriai pont sorakozik.',
      },
    ],
    tryItPrompts: [
      'Próbáld végig a csúszkával a 3 külön nézetet (Szakasz, Félegyenes, Egyenes), és hasonlítsd össze a nyilakat!',
      'Húzd a P pontot addig, amíg zöldre nem vált (P ∈ e — illeszkedik az egyenesre)!',
    ],
    quiz: [
      {
        question: 'Melyik alapalakzatnak van pontosan 1 végpontja (kezdőpontja), és a másik irányba végtelen?',
        options: ['Szakasz', 'Félegyenes', 'Egyenes', 'Pont'],
        correctIndex: 1,
        explanation: 'A félegyenesnek 1 kezdőpontja van, és onnan egyetlen irányban a végtelenbe nyúlik.',
      },
    ],
  },

  // =========================================================================
  // BEVEZETŐ 2: KÉT EGYENES HELYZETE (METSZŐ, PÁRHUZAMOS, MERŐLEGES, EGYBEESŐ)
  // =========================================================================
  {
    id: 'parallel-perpendicular-lines',
    categoryId: 'grade-intro',
    title: 'Két egyenes helyzete: metsző, párhuzamos, merőleges',
    shortTitle: 'Metsző, párhuzamos, merőleges',
    subtitle: 'Forgasd el és told el az f egyenest az e-hez képest: mikor metszik egymást, mikor merőlegesek (⊥) és mikor párhuzamosak (∥)?',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Két síkbeli egyenes 4 helyzetben állhat egymáshoz képest: metsző, merőleges (speciális metsző, 90°), párhuzamos (0 közös pont) vagy egybeeső (végtelen sok közös pont). Próbáld ki mind a négyet élőben!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      C: { x: 465, y: 120 },
    },
    controlPoints: [
      {
        id: 'C',
        label: 'C',
        hint: 'Húzd a C pontot körbe az f egyenes elforgatásához (0° = párhuzamos, 90° = merőleges)!',
        constrain: (p) => {
          const pivot = { x: 350, y: 225 }
          const r = 135
          let ang = Math.atan2(p.y - pivot.y, p.x - pivot.x)
          // Gentle magnetic snap to horizontal (0°, 180° -> parallel) and vertical (±90° -> perpendicular)
          const deg = ((ang * 180) / Math.PI + 360) % 360
          for (const target of [0, 90, 180, 270, 360]) {
            if (Math.abs(deg - target) < 4.5) {
              ang = (target * Math.PI) / 180
              break
            }
          }
          return { x: pivot.x + r * Math.cos(ang), y: pivot.y + r * Math.sin(ang) }
        },
      },
    ],
    extraSlider: {
      label: 'f egyenes függőleges eltolása (párhuzamos ↔ egybeeső)',
      min: 0,
      max: 90,
      step: 5,
      defaultValue: 0,
      formatValue: (v) => (v === 0 ? '0 cm (közös középpont)' : `${fmt(v / 30, 1)} cm eltolás`),
    },
    steps: [
      {
        title: 'Metsző egyenesek — Pontosan 1 közös pont (M)',
        description:
          'Ha a két egyenes iránya eltér, a síkban pontosan egyetlen $M$ **metszéspontban** találkoznak ($e \\cap f = \\{M\\}$), és négy szöget zárnak be.',
        math: 'e \\cap f = \\{M\\} \\quad (1\\text{ közös pont})',
      },
      {
        title: 'Merőleges egyenesek (e ⊥ f) — Pontosan 90°-os metszés!',
        description:
          'Húzd a $C$ pontot pontosan fel vagy le! Amikor a két egyenes **$90^\\circ$-os derékszöget** zár be, **merőlegesek** egymásra — ezt a $\\perp$ jellel és kis derékszög-jellel jelöljük.',
        math: 'e \\perp f \\iff \\alpha = 90^\\circ',
      },
      {
        title: 'Párhuzamos (e ∥ f) és egybeeső (e = f) egyenesek',
        description:
          'Húzd a $C$ pontot vízszintesbe ($0^\\circ$), majd növeld a csúszkával az eltolást! A **párhuzamos** egyenesek ($e \\parallel f$) soha nem találkoznak ($0$ közös pont), távolságuk mindenütt egyenlő. Ha $0$ az eltolás, **egybeesnek** ($e = f$)!',
        math: 'e \\parallel f \\implies e \\cap f = \\emptyset \\; (0\\text{ közös pont}), \\qquad e = f \\; (\\infty\\text{ közös pont})',
        tip: 'Húzd a C pontot vízszintesre, és mozgasd az eltolás csúszkát: 0 cm-nél egybeesők, felette párhuzamosak!',
      },
    ],
    buildScene: (pts, shiftPx) => {
      const eA = { x: 120, y: 225 }
      const eB = { x: 580, y: 225 }
      const pivotBase = { x: 350, y: 225 }
      const dir = norm(sub(pts.C, pivotBase))
      const fPivot = { x: pivotBase.x, y: pivotBase.y - shiftPx }
      const fA = sub(fPivot, scale(dir, 180))
      const fB = add(fPivot, scale(dir, 180))

      // Angle between horizontal e and f in [0°, 90°]
      const rawDeg = Math.abs((Math.atan2(dir.y, dir.x) * 180) / Math.PI)
      const acuteDeg = Math.min(rawDeg, 180 - rawDeg)
      const isParallel = acuteDeg < 1.2
      const isCoincident = isParallel && shiftPx === 0
      const isPerp = Math.abs(acuteDeg - 90) < 1.2

      const inter = isParallel ? null : lineLineIntersect(eA, eB, fA, fB)

      const relationLabel = isCoincident
        ? 'Egybeeső (e = f)'
        : isParallel
          ? 'Párhuzamos (e ∥ f)'
          : isPerp
            ? 'Merőleges (e ⊥ f)'
            : 'Metsző egyenesek'
      const commonPts = isCoincident ? 'Végtelen sok (∞)' : isParallel ? '0 (nincs)' : '1 metszéspont (M)'

      const elements: SceneElement[] = [
        // Reference horizontal line e
        { kind: 'line', id: 'line-e', a: eA, b: eB, step: 0, style: 'primary', width: 2.8 },
        {
          kind: 'text',
          id: 'lbl-e',
          p: { x: 105, y: 245 },
          text: 'e egyenes',
          step: 0,
          style: 'primary',
          size: 13,
          italic: true,
        },
        // Movable line f
        {
          kind: 'line',
          id: 'line-f',
          a: fA,
          b: fB,
          step: 0,
          style: isParallel ? 'emerald' : isPerp ? 'crimson' : 'gold',
          dashed: isCoincident,
          width: 2.8,
        },
        {
          kind: 'text',
          id: 'lbl-f',
          p: add(sub(fPivot, scale(dir, 145)), { x: -34, y: 16 }),
          text: 'f egyenes',
          step: 0,
          style: isParallel ? 'emerald' : isPerp ? 'crimson' : 'gold',
          size: 13,
          italic: true,
        },
      ]

      // If parallel & separated, show constant perpendicular distance d at two places!
      if (isParallel && shiftPx > 0) {
        const dCm = shiftPx / 30
        elements.push(
          {
            kind: 'segment',
            id: 'par-d1',
            a: { x: 240, y: 225 },
            b: { x: 240, y: 225 - shiftPx },
            step: 2,
            style: 'emerald',
            dashed: true,
            width: 2,
            label: `d = ${fmt(dCm, 1)} cm`,
            labelOffset: { x: -46, y: 0 },
          },
          {
            kind: 'segment',
            id: 'par-d2',
            a: { x: 460, y: 225 },
            b: { x: 460, y: 225 - shiftPx },
            step: 2,
            style: 'emerald',
            dashed: true,
            width: 2,
            label: `d = ${fmt(dCm, 1)} cm`,
            labelOffset: { x: 46, y: 0 },
          },
          { kind: 'rightAngle', id: 'ra-d1', vertex: { x: 240, y: 225 }, p1: eB, p2: { x: 240, y: 225 - shiftPx }, step: 2, style: 'emerald', size: 10 },
          { kind: 'rightAngle', id: 'ra-d2', vertex: { x: 460, y: 225 }, p1: eB, p2: { x: 460, y: 225 - shiftPx }, step: 2, style: 'emerald', size: 10 }
        )
      }

      // If intersecting, highlight M and angle (or right-angle symbol!)
      if (inter) {
        const rightOnE = add(inter, { x: 80, y: 0 })
        const dirToUpper = dir.y < 0 ? dir : scale(dir, -1)
        const upperOnF = add(inter, scale(dirToUpper, 80))

        if (isPerp) {
          elements.push({
            kind: 'rightAngle',
            id: 'ra-perp',
            vertex: inter,
            p1: rightOnE,
            p2: upperOnF,
            step: 1,
            style: 'crimson',
            size: 18,
          })
        } else {
          elements.push({
            kind: 'angleArc',
            id: 'ang-inter',
            vertex: inter,
            p1: rightOnE,
            p2: upperOnF,
            r: 36,
            step: 0,
            style: 'gold',
            label: `${fmt(acuteDeg, 1)}°`,
          })
        }

        elements.push({
          kind: 'point',
          id: 'pt-m',
          p: inter,
          label: 'M',
          step: 0,
          style: 'crimson',
          radius: 5.5,
          labelOffset: { x: -16, y: 18 },
        })
      }

      // Status banner at top
      elements.push(
        {
          kind: 'text',
          id: 'status-banner',
          p: { x: 350, y: 50 },
          text: `${relationLabel}  •  Közös pontok: ${commonPts}`,
          step: 0,
          style: isParallel ? 'emerald' : isPerp ? 'crimson' : 'gold',
          size: 14.5,
        },
        {
          kind: 'point',
          id: 'pt-c',
          p: { x: pts.C.x, y: pts.C.y - shiftPx },
          label: 'C',
          step: 0,
          style: 'crimson',
          draggableId: 'C',
          labelOffset: { x: 16, y: -14 },
        }
      )

      return {
        elements,
        measurements: [
          { label: 'Két egyenes helyzete', value: relationLabel, accent: isParallel ? 'emerald' : isPerp ? 'blue' : 'gold' },
          { label: 'Közös pontok száma', value: commonPts, accent: 'violet' },
          { label: 'Bezárt szög (α)', value: `${fmt(acuteDeg, 1)}°`, accent: 'blue' },
          { label: 'Eltolás / távolság', value: isParallel ? `${fmt(shiftPx / 30, 1)} cm` : '0 cm (metsző)', accent: 'emerald' },
        ],
      }
    },
    proofIntro: 'Egy síkban két egyenes kölcsönös helyzete a közös pontjaik száma szerint osztályozható.',
    proofSteps: [
      {
        title: '1. Közös pontok száma: 0, 1 vagy végtelen',
        explanation: 'Két különböző egyenesnek nem lehet 2 közös pontja (mert két pont már egyértelműen meghatározza az egyenest!). Így vagy $0$ (párhuzamos), vagy $1$ (metsző), vagy $\\infty$ (egybeeső) közös pontjuk van.',
        math: '|e \\cap f| \\in \\{0,\\; 1,\\; \\infty\\}',
        relatedStep: 0,
      },
      {
        title: '2. A merőlegesség speciális metszés',
        explanation: 'Ha a metszéspontnál keletkező mind a $4$ szög egyenlő ($360^\\circ / 4 = 90^\\circ$), az egyenesek merőlegesek ($e \\perp f$).',
        math: 'e \\perp f \\iff \\alpha = 90^\\circ',
        relatedStep: 1,
      },
    ],
    proofConclusion: 'Eukleidész párhuzamossági axiómája: egy egyeneshez egy rajta kívül fekvő ponton át pontosan egy párhuzamos egyenes húzható!',
    funFacts: [
      {
        title: 'A 3D térben létezik egy 5. eset is: a kitérő egyenesek!',
        body: 'A térben két egyenes úgy is elkerülheti egymást (0 közös pont), hogy közben nem párhuzamosak — például egy felüljáró és az alatta futó autópálya!',
      },
    ],
    tryItPrompts: [
      'Forgasd a C pontot 90°-ra (piros derékszögjel: e ⊥ f)!',
      'Forgasd a C pontot vízszintesre, és húzd az eltolás csúszkát 0 cm-ről 2 cm-re (Egybeeső ↔ Párhuzamos)!',
    ],
    quiz: [
      {
        question: 'Hány közös pontja lehet két különböző síkbeli egyenesnek?',
        options: ['Csak 1', '0 vagy 1', '0, 1 vagy 2', 'Mindig végtelen sok'],
        correctIndex: 1,
        explanation: 'Két különböző síkbeli egyenes vagy párhuzamos (0 közös pont), vagy metsző (1 közös pont). 2 közös pont már egybeesést jelentene.',
      },
    ],
  },

  // =========================================================================
  // BEVEZETŐ 3: SZÖGEK ÉS FAJTÁI (0°–360° INTERAKTÍV SZÖGMÉRŐVEL)
  // =========================================================================
  {
    id: 'angles-and-types',
    categoryId: 'grade-intro',
    title: 'Szögek és fajtái (0°–360° szögmérővel)',
    shortTitle: 'Szögek és fajtái (0°–360°)',
    subtitle: 'Forgasd végig a 7 szögfajtát a nullszögtől a teljesszögig, és ellenőrizd: számít-e a szög szárainak hossza?',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Egyetlen csúszkával bejárhatod mind a 7 szögfajtát (nullszög, hegyesszög, derékszög, tompaszög, egyenesszög, homorúszög, teljesszög) egy élő 360°-os szögmérőn! A piros pont húzásával pedig kipróbálhatod, mi történik, ha meghosszabbítod a szög szárát.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      R: { x: 465, y: 220 },
    },
    controlPoints: [
      {
        id: 'R',
        label: 'R',
        hint: 'Húzd balra/jobbra a szög szárának hosszát — figyeld, hogy az α szög mértéke VÁLTOZATLAN marad!',
        constrain: (p) => ({
          x: clamp(p.x, 425, 540),
          y: 220,
        }),
      },
    ],
    extraSlider: {
      label: 'Szög nagysága (α: 0° → 360°)',
      min: 0,
      max: 360,
      step: 5,
      defaultValue: 60,
      formatValue: (v) => `${v}° — ${classifyAngleHu(v).name}`,
    },
    steps: [
      {
        title: 'A szög részei: csúcs (O), szárak és szög-tartomány',
        description:
          'Egy közös $O$ csúcsból kiinduló két félegyenes ($OA$ és $OB$) két tartományra bontja a síkot. **Fontos:** a szög nagysága CSAK a szárak elfordulásától függ — húzd a piros $R$ pontot, a szár hossza nem változtatja meg a szöget!',
        math: '\\angle AOB = \\alpha',
      },
      {
        title: 'Konvex szögek (0°–180°): null-, hegyes-, derék-, tompa-, egyenesszög',
        description:
          'Állítsd a csúszkát $0^\\circ$ (**Nullszög**), $60^\\circ$ (**Hegyesszög**), $90^\\circ$ (**Derékszög**), $135^\\circ$ (**Tompaszög**) és $180^\\circ$ (**Egyenesszög**) értékekre! Mindegyik legfeljebb $180^\\circ$-os (konvex) szög.',
        math: '0^\\circ < \\text{hegyes} < 90^\\circ < \\text{tompa} < 180^\\circ',
      },
      {
        title: 'Homorúszög (180°–360°) és Teljesszög (360°)',
        description:
          'Húzd a csúszkát $180^\\circ$ fölé! A $180^\\circ$ és $360^\\circ$ közötti szögek a **homorú (konkáv) szögek**, egy teljes körülfordulás pedig a **360°-os teljesszög**! A kiegészítő szög mindig $360^\\circ - \\alpha$.',
        math: '180^\\circ < \\text{homorú} < 360^\\circ, \\qquad \\alpha + \\beta = 360^\\circ',
        tip: 'Próbáld ki a 0°, 90°, 180°, 240° és 360° értékeket — és húzd meg az R pontot, hogy lásd: a szár hossza nem számít!',
      },
    ],
    buildScene: (pts, deg) => {
      const O = { x: 350, y: 220 }
      const armLen = Math.max(75, pts.R.x - O.x)
      const rad = (deg * Math.PI) / 180
      // Mathematical CCW rotation from +x (SVG y is downward => y = O.y - r*sin(rad))
      const A = { x: O.x + armLen, y: O.y }
      const B = { x: O.x + armLen * Math.cos(rad), y: O.y - armLen * Math.sin(rad) }
      const info = classifyAngleHu(deg)
      const styleMap = {
        muted: 'muted' as const,
        emerald: 'emerald' as const,
        crimson: 'crimson' as const,
        gold: 'gold' as const,
        violet: 'violet' as const,
        blue: 'primary' as const,
      }
      const colStyle = styleMap[info.accent]
      const protractorR = 148

      const elements: SceneElement[] = [
        // Protractor outer circle & major 90° reference axes
        {
          kind: 'circle',
          id: 'prot-circle',
          center: O,
          r: protractorR,
          step: 0,
          style: 'muted',
          dashed: true,
          width: 1.3,
        },
        {
          kind: 'segment',
          id: 'axis-h',
          a: { x: O.x - protractorR - 14, y: O.y },
          b: { x: O.x + protractorR + 14, y: O.y },
          step: 0,
          style: 'construction',
          dashed: true,
          width: 1.1,
        },
        {
          kind: 'segment',
          id: 'axis-v',
          a: { x: O.x, y: O.y - protractorR - 14 },
          b: { x: O.x, y: O.y + protractorR + 14 },
          step: 0,
          style: 'construction',
          dashed: true,
          width: 1.1,
        },
        // Degree tick marks every 30° around the protractor
        ...Array.from({ length: 12 }, (_, i) => {
          const aDeg = i * 30
          const aRad = (aDeg * Math.PI) / 180
          const pIn = { x: O.x + (protractorR - 6) * Math.cos(aRad), y: O.y - (protractorR - 6) * Math.sin(aRad) }
          const pOut = { x: O.x + (protractorR + 6) * Math.cos(aRad), y: O.y - (protractorR + 6) * Math.sin(aRad) }
          return {
            kind: 'segment' as const,
            id: `tick-${aDeg}`,
            a: pIn,
            b: pOut,
            step: 0,
            style: 'muted' as const,
            width: aDeg % 90 === 0 ? 1.8 : 1.1,
          }
        }),
        { kind: 'text', id: 'lbl-0', p: { x: O.x + protractorR + 40, y: O.y - 16 }, text: '0° / 360°', step: 0, style: 'muted', size: 11.5 },
        { kind: 'text', id: 'lbl-90', p: { x: O.x, y: O.y - protractorR - 22 }, text: '90°', step: 0, style: 'crimson', size: 12 },
        { kind: 'text', id: 'lbl-180', p: { x: O.x - protractorR - 24, y: O.y }, text: '180°', step: 0, style: 'violet', size: 12 },
        { kind: 'text', id: 'lbl-270', p: { x: O.x, y: O.y + protractorR + 22 }, text: '270°', step: 0, style: 'muted', size: 11.5 },
      ]

      // Filled angle sector (special-case 0°, 90°, and 360°!)
      const sectorR = 64
      if (deg >= 359.5) {
        elements.push({
          kind: 'circle',
          id: 'full-angle-disk',
          center: O,
          r: sectorR,
          step: 0,
          style: 'crimson',
          fill: 'rgba(220, 38, 38, 0.18)',
          width: 2.5,
        })
      } else if (deg > 0.5) {
        elements.push({
          kind: 'arc',
          id: 'angle-sector',
          center: O,
          r: sectorR,
          startAngle: 0,
          endAngle: -rad,
          ccw: true,
          closed: true,
          step: 0,
          style: colStyle,
          fill:
            colStyle === 'emerald'
              ? 'rgba(5, 150, 105, 0.22)'
              : colStyle === 'crimson'
                ? 'rgba(220, 38, 38, 0.22)'
                : colStyle === 'gold'
                  ? 'rgba(217, 119, 6, 0.22)'
                  : colStyle === 'violet'
                    ? 'rgba(124, 58, 237, 0.22)'
                    : 'rgba(29, 78, 216, 0.20)',
          width: 2.4,
        })
      }

      if (Math.abs(deg - 90) < 0.5) {
        elements.push({
          kind: 'rightAngle',
          id: 'ra-90',
          vertex: O,
          p1: A,
          p2: B,
          step: 0,
          style: 'crimson',
          size: 20,
        })
      }

      // The two rays OA (fixed +x) and OB (rotated by deg)
      const dirB = { x: Math.cos(rad), y: -Math.sin(rad) }
      elements.push(
        { kind: 'segment', id: 'arm-a', a: O, b: A, step: 0, style: 'primary', width: 3.4 },
        ...arrowSegments('arr-a', A, { x: 1, y: 0 }, 0, 'primary'),
        { kind: 'segment', id: 'arm-b', a: O, b: B, step: 0, style: colStyle, width: 3.4 },
        ...arrowSegments('arr-b', B, dirB, 0, colStyle),
        // Angle value inside / near sector
        {
          kind: 'text',
          id: 'ang-val',
          p: {
            x: O.x + (sectorR + 24) * Math.cos(rad / 2),
            y: O.y - (sectorR + 24) * Math.sin(rad / 2),
          },
          text: `${deg}°`,
          step: 0,
          style: colStyle,
          size: 15,
        },
        // Big classification header
        {
          kind: 'text',
          id: 'ang-type-title',
          p: { x: 350, y: 24 },
          text: `${info.name}  (${info.rule})`,
          step: 0,
          style: colStyle,
          size: 15.5,
        },
        { kind: 'point', id: 'pt-o', p: O, label: 'O', step: 0, style: 'primary', labelOffset: { x: -16, y: 16 } },
        {
          kind: 'point',
          id: 'pt-b',
          p: B,
          label: 'B',
          step: 0,
          style: colStyle,
          radius: 4.5,
          labelOffset: { x: 16 * dirB.x, y: 16 * dirB.y - 8 },
        },
        {
          kind: 'point',
          id: 'pt-r',
          p: pts.R,
          label: 'R (szárhossz)',
          step: 0,
          style: 'crimson',
          draggableId: 'R',
          labelOffset: { x: 0, y: 24 },
        }
      )

      return {
        elements,
        measurements: [
          { label: 'Szög típusa', value: info.name, accent: info.accent === 'muted' ? 'blue' : info.accent },
          { label: 'Szög nagysága (α)', value: `${deg}°`, accent: 'gold' },
          { label: 'Kiegészítő (360° − α)', value: `${360 - deg}°`, accent: 'violet' },
          { label: 'Szárhossz (nem számít!)', value: `${fmt(armLen / 35, 1)} cm`, accent: 'emerald' },
        ],
      }
    },
    proofIntro: 'A szögek osztályozása a 90°-os (derékszög) és 180°-os (egyenesszög) határértékekhez viszonyítva történik.',
    proofSteps: [
      {
        title: '1. Konvex (≤ 180°) és konkáv / homorú (> 180°) szögek',
        explanation: 'A $0^\\circ, 90^\\circ, 180^\\circ, 360^\\circ$ nevezetes értékek osztják tartományokra a teljes fordulatot: hegyesszög ($0^\\circ\\text{–}90^\\circ$), tompaszög ($90^\\circ\\text{–}180^\\circ$), homorúszög ($180^\\circ\\text{–}360^\\circ$).',
        math: '0^\\circ \\;\\xrightarrow{\\text{hegyes}}\\; 90^\\circ \\;\\xrightarrow{\\text{tompa}}\\; 180^\\circ \\;\\xrightarrow{\\text{homorú}}\\; 360^\\circ',
        relatedStep: 1,
      },
      {
        title: '2. Miért 360° a teljesszög?',
        explanation: 'Az ókori babiloniak 60-as számrendszere nyomán választották a $360$-at, mert $24$ különböző osztója van ($2, 3, 4, 5, 6, 8, 9, 10, 12, 15, 18, 20, \\dots$), így a kör könnyen darabolható egész fokokra!',
        math: '\\frac{360^\\circ}{4} = 90^\\circ, \\qquad \\frac{360^\\circ}{6} = 60^\\circ, \\qquad \\frac{360^\\circ}{8} = 45^\\circ',
        relatedStep: 2,
      },
    ],
    proofConclusion: 'Egy szög mértéke kizárólag a két szár egymáshoz képesti nyílásszögétől függ — soha nem a megrajzolt szárak hosszától!',
    funFacts: [
      {
        title: 'Óramutatók és szögek!',
        body: 'Egy hagyományos órán 3 órakor pontosan 90°-os derékszöget, 6 órakor 180°-os egyenesszöget, 1 órakor pedig 30°-os hegyesszöget zár be a két mutató!',
      },
    ],
    tryItPrompts: [
      'Húzd végig a csúszkát 0°-tól 360°-ig, és nevezd meg mind a 7 szögfajtát!',
      'Állítsd be 60°-ra, majd húzd balra-jobbra a piros A pontot: figyeld, hogy a 60° nem változik!',
    ],
    quiz: [
      {
        question: 'Milyen szög a 135°-os szög?',
        options: ['Hegyesszög', 'Derékszög', 'Tompaszög', 'Homorúszög'],
        correctIndex: 2,
        explanation: 'Mivel 90° < 135° < 180°, ezért a 135°-os szög tompaszög.',
      },
      {
        question: 'Milyen szög a 225°-os szög?',
        options: ['Tompaszög', 'Egyenesszög', 'Homorúszög', 'Teljesszög'],
        correctIndex: 2,
        explanation: 'Mivel 180° < 225° < 360°, ezért a 225°-os szög homorúszög (konkáv szög).',
      },
    ],
  },

  // =========================================================================
  // BEVEZETŐ 4: SÍKIDOMOK VILÁGA (HÁROMSZÖG, NÉGYSZÖGEK, KONVEX/KONKÁV, KÖR)
  // =========================================================================
  {
    id: 'plane-shapes-overview',
    categoryId: 'grade-intro',
    title: 'Síkidomok világa és osztályozása',
    shortTitle: 'Síkidomok alapjai & fajtái',
    subtitle: 'Fedezd fel egy helyen a háromszögeket, speciális négyszögeket, a konvex–konkáv sokszögeket és a kört!',
    difficulty: 'Alap',
    durationMin: 6,
    summary:
      'Válassz síkidom-családot a csúszkával (1–6), és húzd a piros P pontot! Élőben láthatod a háromszögek szög szerinti fajtáit, a négyszögek tulajdonságait, a konvex és konkáv sokszögek különbségét, valamint a kör részeit.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {
      P: { x: 380, y: 120 },
    },
    controlPoints: [
      {
        id: 'P',
        label: 'P',
        hint: 'Húzd a P pontot a kiválasztott síkidom átalakításához (pl. hegyes ↔ derék ↔ tompa, konvex ↔ konkáv)!',
        constrain: (p) => ({ x: clamp(p.x, 140, 560), y: clamp(p.y, 75, 345) }),
      },
    ],
    extraSlider: {
      label: 'Síkidom-család kiválasztása (1–6)',
      min: 1,
      max: 6,
      step: 1,
      defaultValue: 5,
      formatValue: (v) =>
        [
          '',
          '1. Háromszögek',
          '2. Téglalap & Négyzet',
          '3. Paralelogramma & Rombusz',
          '4. Trapéz & Deltoid',
          '5. Konvex vs. Konkáv sokszög',
          '6. Kör (O, r, d, húr)',
        ][v] ?? '',
    },
    steps: [
      {
        title: 'Sokszögek és görbe vonalú síkidomok',
        description:
          'A **síkidom** a sík egy zárt, határolt része. Ha egyenes szakaszok (oldalak) határolják, **sokszögnek** nevezzük (háromszög, négyszög, ötszög...); ha görbe vonal (pl. körvonal), akkor görbe vonalú síkidom (körlap).',
        math: '\\text{Csúcsok száma} = \\text{Oldalak száma} = \\text{Szögek száma} = n',
      },
      {
        title: 'Négyszögek „családfája” (Trapéz → Paralelogramma → Téglalap/Rombusz → Négyzet)',
        description:
          'Váltogasd a csúszkát $2, 3, 4$ között! Minden négyzet egyben téglalap is és rombusz is; minden téglalap és rombusz paralelogramma; és minden paralelogramma speciális trapéz!',
        math: '\\text{Négyzet} \\subset \\text{Téglalap, Rombusz} \\subset \\text{Paralelogramma} \\subset \\text{Trapéz}',
      },
      {
        title: 'Konvex vs. Konkáv (homorú) sokszög — Teszteld a P csúccsal!',
        description:
          'Állítsd a csúszkát az **5. nézetre**, és húzd a piros $P$ csúcsot befelé! Ha egy sokszögnek minden belső szöge $< 180^\\circ$, akkor **konvex**; ha van befelé ugró ($> 180^\\circ$) szöge, akkor **konkáv (homorú)** — ekkor van olyan átlója, amely kívül fut!',
        math: '\\text{Konvex} \\iff \\text{minden belső szög} < 180^\\circ',
        tip: 'Az 5. nézetben húzd a P pontot a sokszög belsejébe (lefelé) — azonnal átvált Konvexről Konkávra!',
      },
    ],
    buildScene: (pts, family) => {
      const P = pts.P
      const elements: SceneElement[] = []

      // 1. TRIANGLES
      if (family === 1) {
        const A = { x: 210, y: 310 }
        const B = { x: 490, y: 310 }
        const C = { x: clamp(P.x, 140, 560), y: clamp(P.y, 85, 270) }
        const angA = angleBetweenDeg(A, B, C)
        const angB = angleBetweenDeg(B, A, C)
        const angC = angleBetweenDeg(C, A, B)
        const maxAng = Math.max(angA, angB, angC)
        const triType =
          Math.abs(maxAng - 90) < 1.8
            ? 'Derékszögű háromszög'
            : maxAng > 90
              ? 'Tompaszögű háromszög'
              : 'Hegyesszögű háromszög'
        const la = dist(B, C) / 35
        const lb = dist(A, C) / 35
        const lc = dist(A, B) / 35
        const sideType =
          Math.abs(la - lb) < 0.25 && Math.abs(lb - lc) < 0.25
            ? 'Szabályos'
            : Math.abs(la - lb) < 0.25 || Math.abs(lb - lc) < 0.25 || Math.abs(la - lc) < 0.25
              ? 'Egyenlő szárú'
              : 'Általános'

        elements.push(
          {
            kind: 'polygon',
            id: 'tri-1',
            points: [A, B, C],
            step: 0,
            style: maxAng > 91.8 ? 'gold' : Math.abs(maxAng - 90) < 1.8 ? 'crimson' : 'emerald',
            fill: 'rgba(16, 185, 129, 0.14)',
            width: 2.8,
          },
          { kind: 'angleArc', id: 'a1', vertex: A, p1: B, p2: C, r: 28, step: 0, style: 'primary', label: `${fmt(angA, 0)}°` },
          { kind: 'angleArc', id: 'a2', vertex: B, p1: C, p2: A, r: 28, step: 0, style: 'violet', label: `${fmt(angB, 0)}°` },
          { kind: 'angleArc', id: 'a3', vertex: C, p1: A, p2: B, r: 28, step: 0, style: 'gold', label: `${fmt(angC, 0)}°` },
          { kind: 'text', id: 't1-hdr', p: { x: 350, y: 36 }, text: `${triType}  •  ${sideType}`, step: 0, style: 'primary', size: 15 },
          { kind: 'point', id: 'p-a', p: A, label: 'A', step: 0, style: 'primary', labelOffset: { x: -16, y: 14 } },
          { kind: 'point', id: 'p-b', p: B, label: 'B', step: 0, style: 'primary', labelOffset: { x: 16, y: 14 } },
          { kind: 'point', id: 'p-c', p: C, label: 'P', step: 0, style: 'crimson', draggableId: 'P', labelOffset: { x: 0, y: -18 } }
        )

        return {
          elements,
          measurements: [
            { label: 'Szögek alapján', value: triType, accent: 'emerald' },
            { label: 'Oldalak alapján', value: sideType, accent: 'violet' },
            { label: 'Belső szögek', value: `${fmt(angA, 0)}° + ${fmt(angB, 0)}° + ${fmt(angC, 0)}°`, accent: 'gold' },
            { label: 'Oldalak / Csúcsok', value: '3 oldal, 3 csúcs, 0 átló', accent: 'blue' },
          ],
        }
      }

      // 2. RECTANGLE & SQUARE
      if (family === 2) {
        const A = { x: 200, y: 315 }
        const C = { x: clamp(P.x, 300, 540), y: clamp(P.y, 90, 235) }
        const B = { x: C.x, y: A.y }
        const D = { x: A.x, y: C.y }
        const w = (B.x - A.x) / 35
        const h = (A.y - D.y) / 35
        const isSq = Math.abs(w - h) < 0.25
        elements.push(
          {
            kind: 'polygon',
            id: 'rect-2',
            points: [A, B, C, D],
            step: 0,
            style: isSq ? 'emerald' : 'primary',
            fill: isSq ? 'rgba(16, 185, 129, 0.16)' : 'rgba(29, 78, 216, 0.12)',
            width: 2.8,
          },
          { kind: 'rightAngle', id: 'r1', vertex: A, p1: B, p2: D, step: 0, style: 'crimson', size: 14 },
          { kind: 'rightAngle', id: 'r2', vertex: B, p1: A, p2: C, step: 0, style: 'crimson', size: 14 },
          { kind: 'rightAngle', id: 'r3', vertex: C, p1: B, p2: D, step: 0, style: 'crimson', size: 14 },
          { kind: 'rightAngle', id: 'r4', vertex: D, p1: A, p2: C, step: 0, style: 'crimson', size: 14 },
          // Symmetry axes
          { kind: 'segment', id: 'sym-v', a: mid(A, B), b: mid(D, C), step: 1, style: 'violet', dashed: true, width: 1.6 },
          { kind: 'segment', id: 'sym-h', a: mid(A, D), b: mid(B, C), step: 1, style: 'violet', dashed: true, width: 1.6 },
          {
            kind: 'text',
            id: 't2-hdr',
            p: { x: 350, y: 36 },
            text: isSq ? 'Négyzet (4 egyenlő oldal, 4 derékszög, 4 tükörtengely)' : 'Téglalap (4 derékszög, 2 tükörtengely)',
            step: 0,
            style: isSq ? 'emerald' : 'primary',
            size: 14.5,
          },
          { kind: 'point', id: 'p-c', p: C, label: 'P', step: 0, style: 'crimson', draggableId: 'P', labelOffset: { x: 16, y: -16 } }
        )
        return {
          elements,
          measurements: [
            { label: 'Alakzat', value: isSq ? 'Négyzet (a = b)' : 'Téglalap', accent: isSq ? 'emerald' : 'blue' },
            { label: 'Minden szög', value: '90° (4 derékszög)', accent: 'gold' },
            { label: 'Szimmetriatengelyek', value: isSq ? '4 db' : '2 db', accent: 'violet' },
            { label: 'Oldalak (a ; b)', value: `${fmt(w, 1)} ; ${fmt(h, 1)} cm`, accent: 'blue' },
          ],
        }
      }

      // 3. PARALLELOGRAM & RHOMBUS
      if (family === 3) {
        const A = { x: 190, y: 300 }
        const B = { x: 420, y: 300 }
        const D = { x: clamp(P.x, 140, 420), y: clamp(P.y, 95, 240) }
        const C = add(D, sub(B, A))
        const a = dist(A, B) / 35
        const b = dist(A, D) / 35
        const isRhomb = Math.abs(a - b) < 0.25
        elements.push(
          {
            kind: 'polygon',
            id: 'par-3',
            points: [A, B, C, D],
            step: 0,
            style: isRhomb ? 'emerald' : 'gold',
            fill: isRhomb ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.14)',
            width: 2.8,
          },
          { kind: 'segment', id: 'd1', a: A, b: C, step: 1, style: 'muted', dashed: true, width: 1.6 },
          { kind: 'segment', id: 'd2', a: B, b: D, step: 1, style: 'muted', dashed: true, width: 1.6 },
          { kind: 'point', id: 'mid-o', p: mid(A, C), label: 'O', step: 1, style: 'violet', radius: 4, labelOffset: { x: 0, y: -15 } },
          {
            kind: 'text',
            id: 't3-hdr',
            p: { x: 350, y: 36 },
            text: isRhomb ? 'Rombusz (a = b, átlók merőlegesek és felezik egymást!)' : 'Paralelogramma (2-2 párhuzamos, egyenlő oldal)',
            step: 0,
            style: isRhomb ? 'emerald' : 'gold',
            size: 14,
          },
          { kind: 'point', id: 'p-d', p: D, label: 'P', step: 0, style: 'crimson', draggableId: 'P', labelOffset: { x: -16, y: -14 } }
        )
        return {
          elements,
          measurements: [
            { label: 'Alakzat', value: isRhomb ? 'Rombusz (a = b)' : 'Paralelogramma', accent: isRhomb ? 'emerald' : 'gold' },
            { label: 'Párhuzamos oldalpárok', value: '2 pár (AB ∥ CD, AD ∥ BC)', accent: 'blue' },
            { label: 'Átlók tulajdonsága', value: isRhomb ? 'Felezik egymást és ⊥' : 'Felezik egymást', accent: 'violet' },
            { label: 'Oldalak (a ; b)', value: `${fmt(a, 1)} ; ${fmt(b, 1)} cm`, accent: 'emerald' },
          ],
        }
      }

      // 4. TRAPEZOID & DELTOID
      if (family === 4) {
        const A = { x: 170, y: 310 }
        const B = { x: 530, y: 310 }
        const D = { x: clamp(P.x, 170, 340), y: clamp(P.y, 100, 240) }
        const C = { x: 530 - (D.x - 170) * 0.7, y: D.y }
        const isSym = Math.abs(dist(A, D) - dist(B, C)) < 6
        elements.push(
          {
            kind: 'polygon',
            id: 'trap-4',
            points: [A, B, C, D],
            step: 0,
            style: 'violet',
            fill: 'rgba(124, 58, 237, 0.14)',
            width: 2.8,
          },
          { kind: 'segment', id: 'base-bot', a: A, b: B, step: 0, style: 'primary', width: 3.2, label: 'alap (a ∥ c)', labelOffset: { x: 0, y: 22 } },
          { kind: 'segment', id: 'base-top', a: D, b: C, step: 0, style: 'primary', width: 3.2, label: 'fedőlap (c)', labelOffset: { x: 0, y: -18 } },
          {
            kind: 'text',
            id: 't4-hdr',
            p: { x: 350, y: 36 },
            text: isSym ? 'Húrtrapéz (szimmetrikus trapéz, b = d)' : 'Trapéz (legalább 1 pár párhuzamos oldal: a ∥ c)',
            step: 0,
            style: 'violet',
            size: 14.5,
          },
          { kind: 'point', id: 'p-d', p: D, label: 'P', step: 0, style: 'crimson', draggableId: 'P', labelOffset: { x: -16, y: -14 } }
        )
        return {
          elements,
          measurements: [
            { label: 'Alakzat', value: isSym ? 'Szimmetrikus trapéz' : 'Trapéz', accent: 'violet' },
            { label: 'Fő tulajdonság', value: 'Van párhuzamos oldalpár (a ∥ c)', accent: 'blue' },
            { label: 'Szárakon lévő szögek', value: 'Összegük 180°', accent: 'gold' },
            { label: 'Belső szögek összege', value: '360°', accent: 'emerald' },
          ],
        }
      }

      // 5. CONVEX VS CONCAVE POLYGON (Default interactive showcase!)
      if (family === 5) {
        const V0 = { x: 205, y: 295 }
        const V1 = { x: 495, y: 295 }
        const V2 = { x: 540, y: 175 }
        const V3 = { x: clamp(P.x, 220, 480), y: clamp(P.y, 75, 275) } // Draggable top vertex!
        const V4 = { x: 160, y: 175 }
        // Check orientation at V3 relative to chord V4 -> V2 (V4.y = 175, V2.y = 175):
        // In SVG (y downward), V3.y < 175 is ABOVE chord (convex), V3.y > 175 is BELOW chord (CONCAVE!)
        const crossVal = cross(sub(V2, V4), sub(V3, V4))
        const isConcave = crossVal > 4
        const intAngleAtP = isConcave ? 360 - angleBetweenDeg(V3, V4, V2) : angleBetweenDeg(V3, V4, V2)

        elements.push(
          {
            kind: 'polygon',
            id: 'poly-5',
            points: [V0, V1, V2, V3, V4],
            step: 0,
            style: isConcave ? 'crimson' : 'emerald',
            fill: isConcave ? 'rgba(220, 38, 38, 0.14)' : 'rgba(16, 185, 129, 0.16)',
            width: 2.8,
          },
          // Critical diagonal V4 -> V2: stays inside when convex, exits OUTSIDE when concave!
          {
            kind: 'segment',
            id: 'diag-test',
            a: V4,
            b: V2,
            step: 2,
            style: isConcave ? 'crimson' : 'primary',
            dashed: true,
            width: 2.2,
            label: isConcave ? 'Külső átló! (Konkáv)' : 'Belső átló (Konvex)',
            labelOffset: { x: 0, y: isConcave ? -16 : 18 },
          },
          {
            kind: 'text',
            id: 't5-hdr',
            p: { x: 350, y: 36 },
            text: isConcave
              ? `KONKÁV (homorú) ötszög — P-nél ${fmt(intAngleAtP, 0)}° > 180°!`
              : `KONVEX ötszög — minden belső szög < 180° (P-nél ${fmt(intAngleAtP, 0)}°)`,
            step: 0,
            style: isConcave ? 'crimson' : 'emerald',
            size: 14.5,
          },
          { kind: 'point', id: 'v0', p: V0, label: 'A', step: 0, style: 'primary', labelOffset: { x: -15, y: 15 } },
          { kind: 'point', id: 'v1', p: V1, label: 'B', step: 0, style: 'primary', labelOffset: { x: 15, y: 15 } },
          { kind: 'point', id: 'v2', p: V2, label: 'C', step: 0, style: 'primary', labelOffset: { x: 16, y: 0 } },
          { kind: 'point', id: 'v4', p: V4, label: 'E', step: 0, style: 'primary', labelOffset: { x: -16, y: 0 } },
          {
            kind: 'point',
            id: 'v3',
            p: V3,
            label: 'P (húzd le/fel!)',
            step: 0,
            style: 'crimson',
            draggableId: 'P',
            labelOffset: { x: 0, y: isConcave ? 24 : -22 },
          }
        )

        return {
          elements,
          measurements: [
            { label: 'Sokszög típusa', value: isConcave ? 'Konkáv (homorú)' : 'Konvex', accent: isConcave ? 'gold' : 'emerald' },
            { label: 'Belső szög P-nél', value: `${fmt(intAngleAtP, 1)}°`, accent: isConcave ? 'gold' : 'blue' },
            { label: 'EC átló helyzete', value: isConcave ? 'Sokszögön KÍVÜL!' : 'Sokszögön belül', accent: 'violet' },
            { label: 'Oldalak / Csúcsok', value: '5 oldal (ötszög)', accent: 'blue' },
          ],
        }
      }

      // 6. CIRCLE ANATOMY (O, r, d, chord)
      const O = { x: 350, y: 225 }
      const r = clamp(dist(O, P), 55, 160)
      const dirP = norm(sub(P, O))
      const Pedge = add(O, scale(dirP, r))
      const D1 = { x: O.x - r, y: O.y }
      const D2 = { x: O.x + r, y: O.y }
      const H1 = rotate(D2, O, -2.35)
      const H2 = rotate(D2, O, -0.75)
      const rCm = r / 35

      elements.push(
        { kind: 'circle', id: 'circ-6', center: O, r, step: 0, style: 'primary', fill: 'rgba(29, 78, 216, 0.08)', width: 2.8 },
        { kind: 'segment', id: 'diam-6', a: D1, b: D2, step: 0, style: 'emerald', width: 2.6, label: `d = 2r = ${fmt(2 * rCm, 1)} cm`, labelOffset: { x: 0, y: 20 } },
        { kind: 'segment', id: 'rad-6', a: O, b: Pedge, step: 0, style: 'crimson', width: 2.8, label: `r = ${fmt(rCm, 1)} cm`, labelOffset: { x: 28, y: -10 } },
        { kind: 'segment', id: 'chord-6', a: H1, b: H2, step: 1, style: 'gold', width: 2.4, label: 'húr', labelOffset: { x: 0, y: -15 } },
        { kind: 'text', id: 't6-hdr', p: { x: 350, y: 34 }, text: 'Körvonal és körlap: középpont (O), sugár (r), átmérő (d = 2r), húr', step: 0, style: 'primary', size: 14 },
        { kind: 'point', id: 'pt-o', p: O, label: 'O', step: 0, style: 'primary', labelOffset: { x: -14, y: -14 } },
        { kind: 'point', id: 'pt-p', p: Pedge, label: 'P (sugár)', step: 0, style: 'crimson', draggableId: 'P', labelOffset: { x: 24, y: -16 } }
      )

      return {
        elements,
        measurements: [
          { label: 'Kör sugara (r)', value: `${fmt(rCm, 1)} cm`, accent: 'blue' },
          { label: 'Átmérő (d = 2r)', value: `${fmt(2 * rCm, 1)} cm`, accent: 'emerald' },
          { label: 'Kerület (2rπ)', value: `${fmt(2 * Math.PI * rCm, 1)} cm`, accent: 'gold' },
          { label: 'Terület (r²π)', value: `${fmt(Math.PI * rCm * rCm, 1)} cm²`, accent: 'violet' },
        ],
      }
    },
    proofIntro: 'A síkidomokat oldalaik száma, párhuzamossága, szögeik nagysága és konvexitásuk alapján rendezzük rendszerbe.',
    proofSteps: [
      {
        title: '1. Konvex vs. konkáv definíció',
        explanation: 'Egy síkidom akkor **konvex**, ha bármely két pontját összekötő szakasz teljes egészében a síkidom belsejében (vagy határán) halad. Ha van kívülre kilépő szakasz/átló, akkor **konkáv (homorú)**.',
        math: '\\forall X, Y \\in S:\\; \\overline{XY} \\subset S \\iff S \\text{ konvex}',
        relatedStep: 2,
      },
      {
        title: '2. A kör mint mértani hely',
        explanation: 'A körvonal a sík azon pontjainak halmaza, amelyek az $O$ középponttól pontosan $r$ távolságra vannak; a leghosszabb húrja az átmérő ($d = 2r$).',
        math: '|OP| = r, \\qquad d = 2r',
        relatedStep: 0,
      },
    ],
    proofConclusion: 'Ha ismered ezt a 6 alapkategóriát, máris készen állsz a területszámításokra, szerkesztésekre és a 3D testek világára!',
    funFacts: [
      {
        title: 'Miért olyan erős a háromszög?',
        body: 'A háromszög az egyetlen merev sokszög: ha 3 pálcát összecsavarozol, nem tudod elnyomni, míg egy négyzetet oldalról megnyomva rombusszá lapítható — ezért épülnek háromszögekből a hidak és tornyok!',
      },
    ],
    tryItPrompts: [
      'Az 5. nézetben húzd a piros P pontot az EC szaggatott vonal alá, hogy lásd a külső átlót és a konkáv sokszöget!',
      'Válts át az 1. (Háromszögek) és 6. (Kör) nézetre, és kísérletezz a P pont húzásával!',
    ],
    quiz: [
      {
        question: 'Mikor nevezünk egy sokszöget konvexnek?',
        options: [
          'Ha minden oldala egyenlő hosszú',
          'Ha minden belső szöge kisebb 180°-nál (nincs befelé ugró sarka)',
          'Ha van derékszöge',
          'Ha pontosan 4 oldala van',
        ],
        correctIndex: 1,
        explanation: 'Konvex sokszögnél minden belső szög 180°-nál kisebb, így egyetlen átló sem lép ki a sokszögből.',
      },
    ],
  },
]
