import { fmt } from '../../engine/math2d'
import {
  createCuboid,
  rotateAroundAxis,
  spaceDiagonalCuboid,
  surfaceCuboid,
  vec3,
  volumeCuboid,
  type Vec3,
} from '../../engine/math3d'
import type { Lesson, Scene3DElement } from '../../types/geometry'

const EMPTY_2D = () => ({ elements: [], measurements: [] })

export const NAT_3D_LESSONS: Lesson[] = [
  // =========================================================================
  // 3D-1 (5–6. ÉVFOLYAM): KOCKA KITERÍTHETŐ TESTHÁLÓJA (RODRIGUES 3D)
  // =========================================================================
  {
    id: 'cube-net-3d',
    categoryId: 'grade-5-6',
    mode: '3d',
    initialCamera3D: { yaw: 0.65, pitch: 0.52, distance: 15, scale: 58 },
    title: 'Kocka kiteríthető testhálója (Interaktív 3D)',
    shortTitle: 'Kocka testhálója (3D)',
    subtitle: 'Forgasd körbe 3D-ben a kockát, és hajtsd ki 0%-ról 100%-ra a csúszkával, hogy lásd a 6 négyzetlapot!',
    difficulty: 'Alap',
    durationMin: 5,
    summary:
      'Húzd egérrel vagy ujjal bármerre a 3D kockát, miközben a csúszkával szétnyitod síkbeli testhálóvá! Így egy pillanat alatt érthetővé válik, miért 6a² a kocka felszíne és miért igaz az Euler-féle poliédertétel.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Testháló kihajtása (3D → 2D)',
      min: 0,
      max: 100,
      step: 1,
      defaultValue: 35,
      formatValue: (v) => (v === 0 ? 'Zárt kocka (3D)' : v === 100 ? 'Kiterített testháló (2D)' : `${v}% kihajtva`),
    },
    steps: [
      {
        title: 'A kocka alaplapja (a × a négyzet)',
        description:
          'Minden kockát $6$ darab egybevágó, $a$ oldalú négyzetlap határol. Kezdjük az alsó alaplappal, amely a $y = 0$ síkon fekszik!',
        math: 'T_{\\text{1 lap}} = a^2',
      },
      {
        title: 'A 4 oldallap felhajtása (90°-os forgatás az élek körül)',
        description:
          'Az alaplap négy oldalához csatlakozik a 4 színes oldallap (elöl, hátul, balra, jobbra). A csúszka mozgatásakor mindegyik pontosan a saját közös éle körül forog $0^\\circ$ és $90^\\circ$ között!',
        math: 'T_{\\text{palást}} = 4a^2',
      },
      {
        title: 'A fedőlap bezárása — Kész a kocka (A = 6a², V = a³)!',
        description:
          'A hátsó oldallap felső éléhez kapcsolódik a 6. négyzet (a fedőlap). Teljesen összecsukva (0%) zárt kockát kapunk, kiterítve (100%) pedig a klasszikus kereszt alakú testhálót! Forgasd körbe a 3D nézetet!',
        math: 'A = 6a^2, \\qquad V = a^3, \\qquad c - \\text{é} + l = 8 - 12 + 6 = 2',
        tip: 'Húzd a vásznat ujjal/egérrel forgatáshoz, és csúsztasd a Kihajtás csúszkát 0% és 100% között!',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (unfoldPct) => {
      const a = 1.6 // 3D unit side length (represents 4 cm)
      const aCm = 4.0
      const h = a / 2
      const y0 = -0.8
      // foldAngle: 0 rad = flat net on y = y0; pi/2 rad = closed 3D cube!
      const t = (100 - unfoldPct) / 100
      const fold = t * (Math.PI / 2)

      // Base square on y = y0:
      // B0 = (-h, y0, +h) front-left, B1 = (+h, y0, +h) front-right,
      // B2 = (+h, y0, -h) back-right, B3 = (-h, y0, -h) back-left
      const B0 = vec3(-h, y0, h)
      const B1 = vec3(h, y0, h)
      const B2 = vec3(h, y0, -h)
      const B3 = vec3(-h, y0, -h)

      // Helper to rotate all vertices of a flat face around an axis
      const rotPoly = (pts: Vec3[], origin: Vec3, dir: Vec3, rad: number) =>
        pts.map((p) => rotateAroundAxis(p, origin, dir, rad))

      // Flat net faces lying initially on y = y0 before folding UP (+y):
      // Front face attached to edge B0 -> B1 (extends to z = h + a), folds UP by rotating around (B1 - B0) = (+1, 0, 0) by -fold?
      // Check right-hand rule: k = (+1, 0, 0), v = (0, 0, +a) -> k × v = (0, -a, 0) -> so -fold rotates +z toward +y!!
      const frontFlat = [B0, B1, vec3(h, y0, h + a), vec3(-h, y0, h + a)]
      const frontFace = rotPoly(frontFlat, B0, vec3(1, 0, 0), -fold)

      // Back face attached to edge B3 -> B2 (extends to z = -h - a):
      // k = (+1, 0, 0), v = (0, 0, -a) -> k × v = (0, +a, 0) -> +fold rotates -z toward +y!
      const backFlat = [B3, B2, vec3(h, y0, -h - a), vec3(-h, y0, -h - a)]
      const backFace = rotPoly(backFlat, B3, vec3(1, 0, 0), fold)

      // Right face attached to edge B1 -> B2 (extends to x = h + a):
      // k = (0, 0, +1), v = (+a, 0, 0) -> k × v = (0, +a, 0) -> +fold rotates +x toward +y!
      const rightFlat = [B1, B2, vec3(h + a, y0, -h), vec3(h + a, y0, h)]
      const rightFace = rotPoly(rightFlat, B1, vec3(0, 0, 1), fold)

      // Left face attached to edge B0 -> B3 (extends to x = -h - a):
      // k = (0, 0, +1), v = (-a, 0, 0) -> k × v = (0, -a, 0) -> -fold rotates -x toward +y!
      const leftFlat = [B0, B3, vec3(-h - a, y0, -h), vec3(-h - a, y0, h)]
      const leftFace = rotPoly(leftFlat, B0, vec3(0, 0, 1), -fold)

      // Top face attached to back face's far edge (z = -h - a, extends to z = -h - 2a):
      // Stage 1: fold around back far edge by +fold; Stage 2: fold with back face around B3->B2 by +fold!
      const topFlat = [
        vec3(-h, y0, -h - a),
        vec3(h, y0, -h - a),
        vec3(h, y0, -h - 2 * a),
        vec3(-h, y0, -h - 2 * a),
      ]
      const topStage1 = rotPoly(topFlat, vec3(-h, y0, -h - a), vec3(1, 0, 0), fold)
      const topFace = rotPoly(topStage1, B3, vec3(1, 0, 0), fold)

      const elements: Scene3DElement[] = [
        // Step 0: Base face
        {
          kind: 'face3d',
          id: 'face-base',
          points: [B0, B1, B2, B3],
          step: 0,
          style: 'primary',
          opacity: 0.42,
        },
        // Step 1: 4 lateral faces
        {
          kind: 'face3d',
          id: 'face-front',
          points: frontFace,
          step: 1,
          style: 'gold',
          opacity: 0.38,
        },
        {
          kind: 'face3d',
          id: 'face-back',
          points: backFace,
          step: 1,
          style: 'emerald',
          opacity: 0.38,
        },
        {
          kind: 'face3d',
          id: 'face-left',
          points: leftFace,
          step: 1,
          style: 'violet',
          opacity: 0.36,
        },
        {
          kind: 'face3d',
          id: 'face-right',
          points: rightFace,
          step: 1,
          style: 'crimson',
          opacity: 0.36,
        },
        // Step 2: Top lid face
        {
          kind: 'face3d',
          id: 'face-top',
          points: topFace,
          step: 2,
          style: 'primary',
          opacity: 0.44,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Él hossza (a)', value: `${fmt(aCm, 1)} cm`, accent: 'blue' },
          { label: 'Felszín (A = 6a²)', value: `${fmt(6 * aCm * aCm, 1)} cm²`, accent: 'gold' },
          { label: 'Térfogat (V = a³)', value: `${fmt(aCm * aCm * aCm, 1)} cm³`, accent: 'emerald' },
          { label: 'Csúcs / Él / Lap', value: '8 / 12 / 6', accent: 'violet', note: 'c−é+l = 2' },
        ],
      }
    },
    proofIntro:
      'A testháló megmutatja, hogyan függ össze egy 3D test térbeli alakja és a 2D felszíne — és miért teljesül az Euler-féle poliédertétel!',
    proofSteps: [
      {
        title: '1. Miért 6a² a kocka felszíne?',
        explanation:
          'A kiterített testhálón közvetlenül megszámolható mind a $6$ darab egybevágó, $a \\times a$-s négyzetlap, így a teljes felszín pontosan $A = 6 \\cdot a^2$.',
        math: 'A_{\\text{kocka}} = 6a^2',
        relatedStep: 2,
      },
      {
        title: '2. Euler-féle poliédertétel ellenőrzése',
        explanation:
          'Minden konvex poliéderre (kocka, téglatest, gúla, hasáb) igaz Leonhard Euler híres összefüggése a csúcsok ($c$), élek ($\\text{é}$) és lapok ($l$) számára:',
        math: 'c - \\text{é} + l = 8 - 12 + 6 = 2',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A kockának összesen **11 különböző** síkbeli kiteríthető testhálója létezik — mindegyik pontosan 6 négyzetből áll!',
    funFacts: [
      {
        title: '11-féleképpen vágható fel egy kocka!',
        body: 'Ha egy papírkockát 7 éle mentén felvágsz és síkba terítesz, az elforgatásokat nem számítva pontosan 11 különböző testhálót kaphatsz!',
      },
    ],
    tryItPrompts: [
      'Húzd a „Testháló kihajtása” csúszkát 0% és 100% között, miközben 3D-ben körbeforgatod a testet!',
      'Kattints jobb alul a „Felül” gombra 100%-os kihajtásnál: felülnézetből látod a klasszikus kereszt-hálót!',
    ],
    quiz: [
      {
        question: 'Ha egy kocka élének hossza a = 5 cm, mekkora a felszíne (a teljes testháló területe)?',
        options: ['25 cm²', '100 cm²', '125 cm²', '150 cm²'],
        correctIndex: 3,
        explanation: 'Egy lap területe 5² = 25 cm², a 6 lap összterülete (felszín) 6 · 25 = 150 cm².',
      },
    ],
  },

  // =========================================================================
  // 3D-2 (8–11. ÉVFOLYAM): TÉGLATEST LAPÁTLÓJA, TESTÁTLÓJA ÉS HAJLÁSSZÖGE (3D)
  // =========================================================================
  {
    id: 'cuboid-diagonal-3d',
    categoryId: 'grade-8',
    mode: '3d',
    initialCamera3D: { yaw: 0.58, pitch: 0.36, distance: 15, scale: 48 },
    title: 'Téglatest lapátlója, testátlója és hajlásszöge (3D)',
    shortTitle: 'Téglatest testátlója (3D)',
    subtitle: 'Kétszeres Püthagorasz-tétel a térben: D = √(a² + b² + c²) élőben forgatható 3D téglatestben!',
    difficulty: 'Közép',
    durationMin: 6,
    summary:
      'Forgasd el 3D-ben az áttetsző téglatestet, és állítsd a c magasságát! Belül jól látszik a két egymásra merőleges derékszögű háromszög, amelyekből a testátló és a hajlásszög azonnal kijön.',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Téglatest magassága (c)',
      min: 15,
      max: 60,
      step: 5,
      defaultValue: 35,
      formatValue: (v) => `c = ${fmt(v / 10, 1)} cm`,
    },
    steps: [
      {
        title: 'Az a, b, c élű ABCDEFGH téglatest',
        description:
          'Veszünk egy $a = 6{,}0\\text{ cm}$, $b = 4{,}0\\text{ cm}$ alapélekkel és állítható $c$ magassággal rendelkező téglatestet. Forgasd körbe a 3D nézetben!',
        math: 'V = a \\cdot b \\cdot c, \\qquad A = 2(ab + bc + ac)',
      },
      {
        title: 'Első derékszögű háromszög: az alaplap lapátlója (d)',
        description:
          'Az alsó alaplapon az $ABC$ derékszögű háromszög átfogója a smaragd színű **lapátló** ($AC = d$):',
        math: 'd^2 = a^2 + b^2 \\;\\Longrightarrow\\; d = \\sqrt{a^2 + b^2}',
      },
      {
        title: 'Második derékszögű háromszög: a testátló (D) és φ hajlásszög!',
        description:
          'A függőleges $CG = c$ él merőleges az egész alaplapra, tehát az $AC = d$ lapátlóra is! Az $ACG$ derékszögű háromszögből (arany) azonnal megkapjuk a **testátlót** és az alaplappal bezárt $\\varphi$ hajlásszöget:',
        math: 'D = \\sqrt{d^2 + c^2} = \\sqrt{a^2 + b^2 + c^2}, \\qquad \\tan\\varphi = \\frac{c}{d}',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (cSlider) => {
      const aCm = 6.0
      const bCm = 4.0
      const cCm = (cSlider || 35) / 10
      const scale3d = 0.65
      const mesh = createCuboid(aCm * scale3d, bCm * scale3d, cCm * scale3d)
      const [A, B, C, D, E, F, G, H] = mesh.vertices

      const dFace = Math.hypot(aCm, bCm)
      const dSpace = spaceDiagonalCuboid(aCm, bCm, cCm)
      const phiDeg = (Math.atan2(cCm, dFace) * 180) / Math.PI
      const vol = volumeCuboid(aCm, bCm, cCm)
      const surf = surfaceCuboid(aCm, bCm, cCm)

      const elements: Scene3DElement[] = [
        // Step 0: Translucent cuboid faces + labeled vertices
        ...mesh.faces.map((f, idx) => ({
          kind: 'face3d' as const,
          id: `cuboid-f-${idx}`,
          points: f.map((vi) => mesh.vertices[vi]),
          step: 0,
          style: 'primary' as const,
          opacity: 0.13,
        })),
        { kind: 'segment3d', id: 'edge-a', a: A, b: B, step: 0, style: 'primary', width: 2.5, label: `a = ${fmt(aCm, 1)}` },
        { kind: 'segment3d', id: 'edge-b', a: B, b: C, step: 0, style: 'primary', width: 2.5, label: `b = ${fmt(bCm, 1)}` },
        { kind: 'segment3d', id: 'edge-c', a: C, b: G, step: 0, style: 'violet', width: 3, label: `c = ${fmt(cCm, 1)}`, alwaysOnTop: true },
        { kind: 'point3d', id: 'pt-A', p: A, step: 0, label: 'A', style: 'primary' },
        { kind: 'point3d', id: 'pt-B', p: B, step: 0, label: 'B', style: 'primary' },
        { kind: 'point3d', id: 'pt-C', p: C, step: 0, label: 'C', style: 'primary' },
        { kind: 'point3d', id: 'pt-D', p: D, step: 0, label: 'D', style: 'muted' },
        { kind: 'point3d', id: 'pt-E', p: E, step: 0, label: 'E', style: 'muted' },
        { kind: 'point3d', id: 'pt-F', p: F, step: 0, label: 'F', style: 'muted' },
        { kind: 'point3d', id: 'pt-G', p: G, step: 0, label: 'G', style: 'gold', alwaysOnTop: true },
        { kind: 'point3d', id: 'pt-H', p: H, step: 0, label: 'H', style: 'muted' },

        // Step 1: Base face diagonal AC (emerald) + shaded base right triangle ABC
        {
          kind: 'face3d',
          id: 'tri-base-ABC',
          points: [A, B, C],
          step: 1,
          style: 'emerald',
          opacity: 0.28,
          stroke: false,
        },
        {
          kind: 'segment3d',
          id: 'diag-face-AC',
          a: A,
          b: C,
          step: 1,
          style: 'emerald',
          width: 3.4,
          dashed: true,
          label: `d = ${fmt(dFace)}`,
          alwaysOnTop: true,
        },

        // Step 2: Internal vertical right triangle ACG + golden space diagonal AG!
        {
          kind: 'face3d',
          id: 'tri-diag-ACG',
          points: [A, C, G],
          step: 2,
          style: 'gold',
          opacity: 0.34,
          stroke: false,
        },
        {
          kind: 'segment3d',
          id: 'diag-space-AG',
          a: A,
          b: G,
          step: 2,
          style: 'gold',
          width: 4.2,
          label: `D = ${fmt(dSpace)}`,
          alwaysOnTop: true,
        },
      ]

      return {
        elements,
        measurements: [
          { label: 'Lapátló (d)', value: `${fmt(dFace)} cm`, accent: 'emerald' },
          { label: 'Testátló (D)', value: `${fmt(dSpace)} cm`, accent: 'gold' },
          { label: 'Hajlásszög (φ)', value: `${fmt(phiDeg, 1)}°`, accent: 'violet' },
          { label: 'Térfogat (V)', value: `${fmt(vol, 1)} cm³`, accent: 'blue' },
          { label: 'Felszín (A)', value: `${fmt(surf, 1)} cm²`, accent: 'default' },
        ],
      }
    },
    proofIntro:
      'A térbeli testátló kiszámítása két egymást követő, egyszerű 2D Püthagorasz-tételből áll!',
    proofSteps: [
      {
        title: '1. Lapátló az alaplapban (ABC △)',
        explanation:
          'Az alaplap téglalap, ezért $\\angle ABC = 90^\\circ$. Az $AC = d$ lapátlóra:',
        math: 'd^2 = a^2 + b^2',
        relatedStep: 1,
      },
      {
        title: '2. Testátló a függőleges metszetben (ACG △)',
        explanation:
          'A $CG = c$ oldalél merőleges az alaplap minden egyenesére, így $CG \\perp AC$. Püthagorasz tétele az $ACG$ derékszögű háromszögre:',
        math: 'D^2 = d^2 + c^2 = a^2 + b^2 + c^2 \\;\\Longrightarrow\\; D = \\sqrt{a^2 + b^2 + c^2}',
        relatedStep: 2,
      },
      {
        title: '3. Kocka speciális esete (a = b = c)',
        explanation:
          'Kockánál mindhárom él $a$, ezért a lapátló $d = a\\sqrt{2}$, a testátló pedig $D = a\\sqrt{3}$!',
        math: 'D_{\\text{kocka}} = \\sqrt{3a^2} = a\\sqrt{3}',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'Bármely $a, b, c$ élű téglatest testátlója $D = \\sqrt{a^2 + b^2 + c^2}$, az alaplappal bezárt szöge pedig $\\tan\\varphi = \\frac{c}{\\sqrt{a^2 + b^2}}$.',
    funFacts: [
      {
        title: 'Befér-e egy 70 cm-es esernyő egy 60 × 40 × 30 cm-es bőröndbe?',
        body: 'Átlósan igen! A bőrönd testátlója √(60² + 40² + 30²) = √6100 ≈ 78,1 cm, tehát kényelmesen elfér!',
      },
    ],
    tryItPrompts: [
      'Forgasd el 3D-ben a téglatestet úgy, hogy pont szemben lásd az arany ACG derékszögű háromszöget!',
      'Állítsd a magasságot c = 2,0 és 6,0 cm között — figyeld, hogyan nő a φ hajlásszög!',
    ],
    quiz: [
      {
        question: 'Mekkora egy a = 3 cm, b = 4 cm, c = 12 cm élű téglatest D testátlója?',
        options: ['13 cm', '15 cm', '17 cm', '19 cm'],
        correctIndex: 0,
        explanation: 'D = √(3² + 4² + 12²) = √(9 + 16 + 144) = √169 = 13 cm!',
      },
    ],
  },

  // =========================================================================
  // 3D-3 (11–12. ÉVFOLYAM): KÚPSZELETEK 3D-BEN — KÖR, ELLIPSZIS, PARABOLA, HIPERBOLA
  // =========================================================================
  {
    id: 'conic-sections-3d',
    categoryId: 'grade-11-12',
    mode: '3d',
    initialCamera3D: { yaw: 0.48, pitch: 0.26, distance: 15, scale: 52 },
    title: 'Kúpszeletek 3D-ben — Kör, Ellipszis, Parabola, Hiperbola',
    shortTitle: 'Kúpszeletek 3D-ben',
    subtitle: 'Döntsd meg a metszősíkot 0°-tól 78°-ig egy 3D kettős kúpon, és figyeld meg mind a 4 kúpszeletet!',
    difficulty: 'Haladó',
    durationMin: 7,
    summary:
      'Miért hívják a kört, ellipszist, parabolát és hiperbolát „kúpszeletnek”? Forgasd el a 3D kettős kúpot, és döntsd meg a csúszkával az arany síkot: a metszetgörbe élőben alakul át mind a négy klasszikus görbévé!',
    viewBox: { width: 700, height: 430 },
    initialPoints: {},
    controlPoints: [],
    extraSlider: {
      label: 'Metszősík dőlésszöge (θ)',
      min: 0,
      max: 78,
      step: 1,
      defaultValue: 30,
      formatValue: (v) =>
        v === 0
          ? '0° — Kör'
          : v < 54
            ? `${v}° — Ellipszis`
            : v <= 56
              ? `${v}° — Parabola!`
              : `${v}° — Hiperbola`,
    },
    steps: [
      {
        title: 'A 3D kettős forgáskúp (alkotó dőlése: α = 55°)',
        description:
          'Veszünk egy függőleges tengelyű, csúcsban összeérő **kettős kúpot**, amelynek alkotói $\\alpha = 55^\\circ$-os szöget zárnak be a vízszintes síkkal.',
        math: 'x^2 + z^2 = k^2 y^2, \\qquad k = \\cot 55^\\circ',
      },
      {
        title: 'Az arany metszősík θ dőlésszöge',
        description:
          'Elmetszük a kúpot egy $\\theta$ dőlésszögű síkkal! A metszet típusát egyetlen szám, az $e = \\frac{\\tan\\theta}{\\tan\\alpha}$ arány (excentricitás) dönti el.',
        math: 'e = \\frac{\\tan\\theta}{\\tan 55^\\circ}',
      },
      {
        title: 'A 4 kúpszelet születése (0° → 30° → 55° → 72°)',
        description:
          'Húzd a lenti csúszkát! $\\theta = 0^\\circ$-nál **Kör** ($e = 0$), $0^\\circ < \\theta < 55^\\circ$-nál **Ellipszis** ($0 < e < 1$), $\\theta = 55^\\circ$-nál (párhuzamos az alkotóval!) **Parabola** ($e = 1$), $\\theta > 55^\\circ$-nál pedig mindkét kúpfelet elmetsző **Hiperbola** ($e > 1$)!',
        math: 'e = 0 \\text{ (Kör)}, \\; 0<e<1 \\text{ (Ellipszis)}, \\; e=1 \\text{ (Parabola)}, \\; e>1 \\text{ (Hiperbola)}',
        tip: 'Próbáld ki a 0°, 30°, 55° és 72° értékeket, miközben körbeforgatod a 3D kettős kúpot!',
      },
    ],
    buildScene: EMPTY_2D,
    buildScene3D: (thetaDeg) => {
      const H = 2.45 // Half-height of double cone
      const alphaDeg = 55
      const alphaRad = (alphaDeg * Math.PI) / 180
      const k = 1 / Math.tan(alphaRad) // r = k * |y| -> at y=H, r ≈ 1.72
      const rBase = k * H

      const thetaRad = ((thetaDeg ?? 30) * Math.PI) / 180
      const tanT = Math.tan(thetaRad)
      const e = k * tanT // Exact eccentricity ratio!
      const y0 = -1.05 // Plane crosses y-axis at y0 = -1.05

      const conicType =
        thetaDeg === 0
          ? 'Kör'
          : thetaDeg < 54
            ? 'Ellipszis'
            : thetaDeg <= 56
              ? 'Parabola'
              : 'Hiperbola'

      const elements: Scene3DElement[] = []

      // Step 0: Double cone circles & generators
      const ringN = 44
      const botRing: Vec3[] = []
      const topRing: Vec3[] = []
      for (let i = 0; i < ringN; i++) {
        const phi = (i * 2 * Math.PI) / ringN
        botRing.push(vec3(rBase * Math.cos(phi), -H, rBase * Math.sin(phi)))
        topRing.push(vec3(rBase * Math.cos(phi), H, rBase * Math.sin(phi)))
      }
      elements.push(
        { kind: 'curve3d', id: 'cone-bot-ring', points: botRing, closed: true, step: 0, style: 'primary', width: 2, fill: 'rgba(37, 99, 235, 0.08)' },
        { kind: 'curve3d', id: 'cone-top-ring', points: topRing, closed: true, step: 0, style: 'primary', width: 1.8, fill: 'rgba(37, 99, 235, 0.05)' }
      )
      // 12 double-cone generator lines crossing cleanly through apex O(0, 0, 0)
      for (let i = 0; i < 12; i++) {
        const phi = (i * 2 * Math.PI) / 12
        const bPt = vec3(rBase * Math.cos(phi), -H, rBase * Math.sin(phi))
        const tPt = vec3(-rBase * Math.cos(phi), H, -rBase * Math.sin(phi))
        elements.push({
          kind: 'segment3d',
          id: `cone-gen-${i}`,
          a: bPt,
          b: tPt,
          step: 0,
          style: i % 3 === 0 ? 'primary' : 'construction',
          width: i % 3 === 0 ? 1.6 : 1.05,
          dashed: i % 3 !== 0,
        })
      }
      // Cone axis & apex
      elements.push(
        { kind: 'segment3d', id: 'cone-axis', a: vec3(0, -H - 0.3, 0), b: vec3(0, H + 0.3, 0), step: 0, style: 'muted', dashed: true, width: 1.3 },
        { kind: 'point3d', id: 'cone-apex', p: vec3(0, 0, 0), step: 0, label: 'O', style: 'primary', radius: 4 }
      )

      // Step 1: Translucent slicing plane y = y0 + x * tan(theta)
      // Build a neat square patch along the plane of half-size 2.1 along tilted x and z
      const pSpan = 2.15
      const cosT = Math.cos(thetaRad)
      const sinT = Math.sin(thetaRad)
      const planeVerts: Vec3[] = [
        vec3(-pSpan * cosT, y0 - pSpan * sinT, -pSpan),
        vec3(pSpan * cosT, y0 + pSpan * sinT, -pSpan),
        vec3(pSpan * cosT, y0 + pSpan * sinT, pSpan),
        vec3(-pSpan * cosT, y0 - pSpan * sinT, pSpan),
      ]
      elements.push({
        kind: 'face3d',
        id: 'slice-plane',
        points: planeVerts,
        step: 1,
        style: 'gold',
        opacity: 0.22,
      })

      // Step 2: Exact analytical 3D intersection curve(s) y(phi) = y0 / (1 - e * cos(phi))
      const samples = 180
      const branches: Vec3[][] = []
      let currentBranch: Vec3[] = []

      for (let i = 0; i <= samples; i++) {
        const phi = (i * 2 * Math.PI) / samples
        const denom = 1 - e * Math.cos(phi)
        if (Math.abs(denom) < 0.04) {
          if (currentBranch.length > 1) branches.push(currentBranch)
          currentBranch = []
          continue
        }
        const y = y0 / denom
        if (Math.abs(y) > H) {
          if (currentBranch.length > 1) branches.push(currentBranch)
          currentBranch = []
          continue
        }
        const x = k * y * Math.cos(phi)
        const z = k * y * Math.sin(phi)
        const pt = vec3(x, y, z)
        // Break branch if jumping across apex between lower and upper nappes
        if (currentBranch.length > 0) {
          const prev = currentBranch[currentBranch.length - 1]
          if (Math.sign(prev.y) !== Math.sign(pt.y)) {
            if (currentBranch.length > 1) branches.push(currentBranch)
            currentBranch = [pt]
            continue
          }
        }
        currentBranch.push(pt)
      }
      if (currentBranch.length > 1) branches.push(currentBranch)

      const isClosed = e < 0.99 && branches.length === 1
      branches.forEach((pts, bIdx) => {
        elements.push({
          kind: 'curve3d',
          id: `conic-branch-${bIdx}`,
          points: pts,
          closed: isClosed,
          step: 2,
          style: conicType === 'Hiperbola' ? 'crimson' : conicType === 'Parabola' ? 'violet' : 'emerald',
          width: 4,
          fill: isClosed ? 'rgba(5, 150, 105, 0.22)' : 'none',
          alwaysOnTop: true,
        })
      })

      return {
        elements,
        measurements: [
          {
            label: 'Metszet típusa',
            value: conicType,
            accent: conicType === 'Hiperbola' ? 'crimson' : conicType === 'Parabola' ? 'violet' : 'emerald',
          },
          { label: 'Sík dőlése (θ)', value: `${thetaDeg}°`, accent: 'gold' },
          { label: 'Alkotó dőlése (α)', value: `${alphaDeg}°`, accent: 'blue' },
          {
            label: 'Excentricitás (e)',
            value: fmt(e, 2),
            accent: 'violet',
            note: e < 0.01 ? 'e = 0' : e < 0.98 ? 'e < 1' : e <= 1.03 ? 'e ≈ 1' : 'e > 1',
          },
        ],
      }
    },
    proofIntro:
      'Apollóniosz több mint 2200 éve fedezte fel, hogy a négy legfontosabb síkgörbe valójában egyetlen térbeli család négy arca!',
    proofSteps: [
      {
        title: '1. Kúp és metszősík egyenlete',
        explanation:
          'A függőleges kettős kúp felületén $x = k y \\cos\\varphi$ és $z = k y \\sin\\varphi$ (ahol $k = \\cot\\alpha$). A $\\theta$ dőlésű metszősík egyenlete $y = y_0 + x\\tan\\theta$. Behelyettesítve:',
        math: 'y(\\varphi) = \\frac{y_0}{1 - (k\\tan\\theta)\\cos\\varphi} = \\frac{y_0}{1 - e\\cos\\varphi}',
        relatedStep: 1,
      },
      {
        title: '2. A nevező (1 − e · cos φ) előjele dönt el mindent!',
        explanation:
          'Ha $e = 0$, a nevező állandó (**kör**). Ha $0 < e < 1$, a nevező sosem lesz $0$ (zárt **ellipszis**). Ha $e = 1$, pontosan egy irányban végtelenbe szökik (**parabola**). Ha $e > 1$, a nevező előjelet vált — a sík a felső kúpfelet is elmetszi (**kétágú hiperbola**)!',
        math: 'e = \\frac{\\tan\\theta}{\\tan\\alpha}',
        relatedStep: 2,
      },
    ],
    proofConclusion:
      'A bolygók pályája (ellipszis), az üstökösök pályája (parabola/hiperbola) és a távcsőtükrök görbéi mind egyetlen kettős kúp síkmetszetei!',
    funFacts: [
      {
        title: 'Kepler és a bolygópályák',
        body: 'Az ókori görögök tisztán elméleti kíváncsiságból tanulmányozták a kúpszeleteket — majd 1800 évvel később Kepler és Newton rájött, hogy a gravitáció hatására minden égitest pontosan kúpszelet mentén kering!',
      },
    ],
    tryItPrompts: [
      'Állítsd a sík dőlését 0°-ra (Kör), 30°-ra (Ellipszis), 55°-ra (Parabola), majd 72°-ra (kétágú Hiperbola a két kúpfélen)!',
      'Kattints a „Forgat” gombra, és csodáld meg 3D-ben a kétágú hiperbolát!',
    ],
    quiz: [
      {
        question: 'Melyik kúpszeletet kapjuk, ha a metszősík pontosan párhuzamos a kúp egyik alkotójával (θ = α)?',
        options: ['Kört', 'Ellipszist', 'Parabolát', 'Hiperbolát'],
        correctIndex: 2,
        explanation: 'Amikor θ = α (e = 1), a metszősík párhuzamos a kúp alkotójával, így pontosan egy nyitott ágú parabolát kapunk.',
      },
    ],
  },
]
