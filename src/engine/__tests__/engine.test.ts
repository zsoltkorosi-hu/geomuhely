import { describe, expect, it } from 'vitest'
import {
  computeEarnedBadgeIds,
  DETECTIVE_RIDDLES,
  EMPTY_GAME_STATS,
  NET_CHALLENGES,
  scoreAngleGuess,
} from '../../data/gamesData'
import { GLOSSARY_ENTRIES } from '../../data/glossary'
import { getLessonById, LESSONS } from '../../data/lessons'
import { NAT_3D_LESSONS } from '../../data/lessons/nat3dSolids'
import { NAT_3D_EXTENDED_LESSONS } from '../../data/lessons/nat3dSolidsExtended'
import { classifyAngleHu, NAT_INTRO_LESSONS } from '../../data/lessons/natIntroFoundations'
import { NAT_PLANE_FIGURE_LESSONS } from '../../data/lessons/natPlaneFigures'
import { LESSON_PLAYFUL_GUIDES } from '../../data/playfulGuides'
import { computeZoomAroundPoint } from '../../hooks/useCanvasZoom'
import {
  sanitizeCompletedLessons,
  sanitizeCompletedMissions,
  sanitizeGameStats,
} from '../../services/storage/progressStorage'
import { math2d, math3d, solver } from '../index'

describe('engine/math2d', () => {
  it('verifies Golden Ratio φ identities', () => {
    expect(math2d.PHI).toBeCloseTo(1.6180339887, 7)
    expect(math2d.PHI - 1).toBeCloseTo(1 / math2d.PHI, 9)
    expect(math2d.PHI * math2d.PHI).toBeCloseTo(math2d.PHI + 1, 9)
  })

  it('computes exact circle-circle and line-circle intersections', () => {
    const cc = math2d.circleCircleIntersect({ x: 0, y: 0 }, 5, { x: 6, y: 0 }, 5)
    expect(cc).not.toBeNull()
    expect(cc![0].x).toBeCloseTo(3, 6)
    expect(Math.abs(cc![0].y)).toBeCloseTo(4, 6)

    const lc = math2d.lineCircleIntersect({ x: -10, y: 3 }, { x: 10, y: 3 }, { x: 0, y: 0 }, 5)
    expect(lc).toHaveLength(2)
    expect(Math.abs(lc[0].x)).toBeCloseTo(4, 6)
    expect(lc[0].y).toBeCloseTo(3, 6)
  })

  it('verifies triangle centers and Euler line SM = 2 * SO', () => {
    const A = { x: 0, y: 0 }
    const B = { x: 12, y: 0 }
    const C = { x: 4, y: 9 }
    const S = math2d.centroid(A, B, C)
    const O = math2d.circumcenter(A, B, C)!
    const M = math2d.orthocenter(A, B, C)!

    expect(O).not.toBeNull()
    expect(M).not.toBeNull()

    // Collinearity: cross(S - O, M - O) === 0
    const col = math2d.cross(math2d.sub(S, O), math2d.sub(M, O))
    expect(Math.abs(col)).toBeLessThan(1e-6)

    // Distance ratio SM / SO = 2
    expect(math2d.dist(S, M) / math2d.dist(S, O)).toBeCloseTo(2, 6)

    // Incenter T = r * s check
    const inc = math2d.incenter(A, B, C)
    const perim = math2d.polygonPerimeter([A, B, C])
    const area = math2d.polygonArea([A, B, C])
    expect(inc.radius * (perim / 2)).toBeCloseTo(area, 6)
  })

  it('computes polygon area and Heron triangle area accurately', () => {
    const sq = math2d.regularPolygonVertices({ x: 0, y: 0 }, { x: 1, y: 0 }, 4)
    expect(math2d.polygonArea(sq)).toBeCloseTo(2, 6)
    expect(math2d.triangleAreaHeron(3, 4, 5)).toBeCloseTo(6, 6)
  })
})

describe('engine/math3d', () => {
  it('rotates 3D points around an arbitrary axis using Rodrigues formula', () => {
    const p = math3d.vec3(2, 0, 0)
    const origin = math3d.vec3(1, 0, 0)
    const zAxis = math3d.vec3(0, 0, 1)
    const rotated = math3d.rotateAroundAxis(p, origin, zAxis, Math.PI / 2)
    expect(rotated.x).toBeCloseTo(1, 6)
    expect(rotated.y).toBeCloseTo(1, 6)
    expect(rotated.z).toBeCloseTo(0, 6)
  })

  it('intersects a 3D segment with a plane accurately', () => {
    const plane: math3d.Plane3D = {
      point: math3d.vec3(0, 2, 0),
      normal: math3d.vec3(0, 1, 0),
    }
    const hit = math3d.planeSegmentIntersect(math3d.vec3(0, 0, 0), math3d.vec3(4, 4, 0), plane)
    expect(hit).not.toBeNull()
    expect(hit!.x).toBeCloseTo(2, 6)
    expect(hit!.y).toBeCloseTo(2, 6)
    expect(hit!.z).toBeCloseTo(0, 6)
  })

  it('generates valid 3D solids and verifies Archimedes 1:2:3 volume ratio', () => {
    const cube = math3d.createCube(4)
    expect(cube.vertices).toHaveLength(8)
    expect(cube.faces).toHaveLength(6)
    expect(cube.edges).toHaveLength(12)

    const pyr = math3d.createRegularPyramid(4, 3, 5)
    expect(pyr.vertices).toHaveLength(5)
    expect(pyr.faces).toHaveLength(5)
    expect(pyr.edges).toHaveLength(8)

    expect(math3d.spaceDiagonalCuboid(3, 4, 12)).toBeCloseTo(13, 6)

    const r = 3
    const vCone = math3d.volumeCone(r, 2 * r)
    const vSphere = math3d.volumeSphere(r)
    const vCyl = math3d.volumeCylinder(r, 2 * r)
    expect(vCone + vSphere).toBeCloseTo(vCyl, 6)
    expect(vSphere / vCone).toBeCloseTo(2, 6)
    expect(vCyl / vCone).toBeCloseTo(3, 6)
  })
})

describe('engine/solver (Sandbox dependency graph)', () => {
  it('maintains exact 60° equilateral triangle under free-point dragging', () => {
    const demo = solver.SANDBOX_PRESETS[0].objects
    // Move free point B to an arbitrary rotated/scaled position
    const moved = demo.map((o) =>
      o.id === 'pB' && o.kind === 'freePoint' ? { ...o, x: 510, y: 210 } : o
    )
    const res = solver.resolveSandbox(moved)
    const A = res.points['pA']
    const B = res.points['pB']
    const C = res.points['pC']
    expect(math2d.dist(A, B)).toBeCloseTo(math2d.dist(A, C), 5)
    expect(math2d.dist(A, B)).toBeCloseTo(math2d.dist(B, C), 5)
    expect(res.angles['angC'].deg).toBeCloseTo(60, 5)
  })

  it('cascades deletion of dependent objects cleanly', () => {
    const demo = solver.SANDBOX_PRESETS[0].objects
    const remaining = solver.removeObjectCascade(demo, 'pA')
    // Only pB has no dependency on pA!
    expect(remaining.map((o) => o.id)).toEqual(['pB'])
  })
})

describe('Phase 2 interactive 3D NAT lessons', () => {
  it('unfolds cube net flat onto y = -0.8 at 100% and closes at 0%', () => {
    const cubeLesson = NAT_3D_LESSONS.find((l) => l.id === 'cube-net-3d')!
    const flat = cubeLesson.buildScene3D!(100)
    const facesFlat = flat.elements.filter((e) => e.kind === 'face3d')
    expect(facesFlat).toHaveLength(6)
    for (const f of facesFlat) {
      if (f.kind === 'face3d') {
        for (const pt of f.points) {
          expect(pt.y).toBeCloseTo(-0.8, 5)
        }
      }
    }

    const closed = cubeLesson.buildScene3D!(0)
    const topFace = closed.elements.find((e) => e.id === 'face-top')
    expect(topFace?.kind).toBe('face3d')
    if (topFace && topFace.kind === 'face3d') {
      for (const pt of topFace.points) {
        // Side length is 1.6 above y0 = -0.8 => top sits at y = +0.8!
        expect(pt.y).toBeCloseTo(0.8, 5)
      }
    }
  })

  it('produces Circle, Ellipse, Parabola, and 2-branch Hyperbola in 3D conic sections', () => {
    const conic = NAT_3D_LESSONS.find((l) => l.id === 'conic-sections-3d')!
    expect(conic.buildScene3D!(0).measurements[0].value).toBe('Kör')
    expect(conic.buildScene3D!(30).measurements[0].value).toBe('Ellipszis')
    expect(conic.buildScene3D!(55).measurements[0].value).toBe('Parabola')
    const hyp = conic.buildScene3D!(72)
    expect(hyp.measurements[0].value).toBe('Hiperbola')
    const hypBranches = hyp.elements.filter((e) => e.id.startsWith('conic-branch-'))
    expect(hypBranches.length).toBeGreaterThanOrEqual(2)
  })
})

describe('Canvas Zoom-Around-Point math', () => {
  it('keeps the focal SVG point invariant at the same screen fraction when zooming in/out', () => {
    const baseW = 700
    const baseH = 430
    const initial = { zoom: 1, panX: 0, panY: 0 }
    const focal = { x: 245, y: 129 } // u = 0.35, v = 0.30

    const zoomedIn = computeZoomAroundPoint(initial, 2.5, focal, baseW, baseH)
    expect(zoomedIn.zoom).toBeCloseTo(2.5, 6)
    const uAfter = (focal.x - zoomedIn.panX) / (baseW / zoomedIn.zoom)
    const vAfter = (focal.y - zoomedIn.panY) / (baseH / zoomedIn.zoom)
    expect(uAfter).toBeCloseTo(0.35, 6)
    expect(vAfter).toBeCloseTo(0.3, 6)

    // Clamping bounds check
    const tooSmall = computeZoomAroundPoint(initial, 0.05, focal, baseW, baseH)
    expect(tooSmall.zoom).toBeCloseTo(0.5, 6)
    const tooBig = computeZoomAroundPoint(initial, 12, focal, baseW, baseH)
    expect(tooBig.zoom).toBeCloseTo(4.0, 6)
  })
})

describe('Plane figures (K, T) and Extended 3D unfolding nets', () => {
  it('computes exact area and perimeter for rectangle/square, triangle/parallelogram, and rhombus/deltoid', () => {
    const rect = NAT_PLANE_FIGURE_LESSONS.find((l) => l.id === 'rectangle-square-area')!
    // Initial C = (486, 120) vs A = (166, 320), unitPx = 40 => a = 8 cm, b = 5 cm => K = 26 cm, T = 40 cm²
    const rectScene = rect.buildScene(rect.initialPoints, 100)
    expect(rectScene.measurements[2].value).toContain('26,0')
    expect(rectScene.measurements[3].value).toContain('40,00')

    const par = NAT_PLANE_FIGURE_LESSONS.find((l) => l.id === 'triangle-parallelogram-area')!
    const parScene = par.buildScene(par.initialPoints, 100)
    expect(parScene.elements.some((e) => e.id === 'cut-tri')).toBe(true)

    const kite = NAT_PLANE_FIGURE_LESSONS.find((l) => l.id === 'rhombus-deltoid-area')!
    const kiteScene = kite.buildScene(kite.initialPoints, 100)
    expect(kiteScene.elements.some((e) => e.id === 'bbox')).toBe(true)
  })

  it('folds cuboid net flat at 100% and closes top lid at y0 + c at 0%', () => {
    const cuboid = NAT_3D_EXTENDED_LESSONS.find((l) => l.id === 'cuboid-net-3d')!
    const flat = cuboid.buildScene3D!(100)
    for (const f of flat.elements.filter((e) => e.kind === 'face3d')) {
      if (f.kind === 'face3d') {
        for (const pt of f.points) {
          expect(pt.y).toBeCloseTo(-0.65, 5)
        }
      }
    }
    const closed = cuboid.buildScene3D!(0)
    const top = closed.elements.find((e) => e.id === 'cub-top')
    expect(top?.kind).toBe('face3d')
    if (top && top.kind === 'face3d') {
      for (const pt of top.points) {
        // c = 2.5 * 0.44 = 1.10 above y0 = -0.65 => y = +0.45
        expect(pt.y).toBeCloseTo(0.45, 5)
      }
    }
  })

  it('converges all 4 square-pyramid apices to exact apex (0, y0+m, 0) at 0% and lies flat at 100%', () => {
    const pyr = NAT_3D_EXTENDED_LESSONS.find((l) => l.id === 'pyramid-net-3d')!
    const closed = pyr.buildScene3D!(0)
    const sideIds = ['pyr-front', 'pyr-back', 'pyr-right', 'pyr-left']
    for (const id of sideIds) {
      const f = closed.elements.find((e) => e.id === id)
      expect(f?.kind).toBe('face3d')
      if (f && f.kind === 'face3d') {
        const apex = f.points[2]
        // y0 = -0.75, m = 4.0 * 0.34 = 1.36 => apex y = +0.61
        expect(apex.x).toBeCloseTo(0, 5)
        expect(apex.y).toBeCloseTo(0.61, 5)
        expect(apex.z).toBeCloseTo(0, 5)
      }
    }
    const flat = pyr.buildScene3D!(100)
    for (const id of sideIds) {
      const f = flat.elements.find((e) => e.id === id)
      if (f && f.kind === 'face3d') {
        expect(f.points[2].y).toBeCloseTo(-0.75, 5)
      }
    }
  })

  it('isometrically unrolls cylinder shell to exact 2πr rectangle and coplanar disks on z = -r at 100%', () => {
    const cyl = NAT_3D_EXTENDED_LESSONS.find((l) => l.id === 'cylinder-cone-net-3d')!
    const r = 2.0 * 0.45 // 0.90
    const flat = cyl.buildScene3D!(100)
    const botArc = flat.elements.find((e) => e.id === 'cyl-bot-arc')
    expect(botArc?.kind).toBe('curve3d')
    if (botArc && botArc.kind === 'curve3d') {
      const first = botArc.points[0]
      const last = botArc.points[botArc.points.length - 1]
      expect(last.x - first.x).toBeCloseTo(2 * Math.PI * r, 5)
      expect(first.z).toBeCloseTo(-r, 5)
      expect(last.z).toBeCloseTo(-r, 5)
    }
    const botDisk = flat.elements.find((e) => e.id === 'cyl-bot-disk')
    const topDisk = flat.elements.find((e) => e.id === 'cyl-top-disk')
    if (botDisk?.kind === 'face3d' && topDisk?.kind === 'face3d') {
      for (const pt of [...botDisk.points, ...topDisk.points]) {
        expect(pt.z).toBeCloseTo(-r, 5)
      }
    }
  })
})

describe('Storage security sanitization', () => {
  it('filters out invalid, non-string, XSS-like, and duplicate entries safely', () => {
    expect(sanitizeCompletedLessons(null)).toEqual([])
    expect(sanitizeCompletedLessons('not-an-array')).toEqual([])
    expect(
      sanitizeCompletedLessons([
        'cube-net-3d',
        'cube-net-3d',
        '<script>alert(1)</script>',
        12345,
        { evil: true },
        'golden-inner',
        'INVALID UPPERCASE',
      ])
    ).toEqual(['cube-net-3d', 'golden-inner'])
  })
})

describe('Introductory geometry foundations (Bevezető alapfogalmak)', () => {
  it('classifies all 7 Hungarian angle types accurately across 0°–360°', () => {
    expect(classifyAngleHu(0).name).toBe('Nullszög')
    expect(classifyAngleHu(45).name).toBe('Hegyesszög')
    expect(classifyAngleHu(90).name).toBe('Derékszög')
    expect(classifyAngleHu(135).name).toBe('Tompaszög')
    expect(classifyAngleHu(180).name).toBe('Egyenesszög')
    expect(classifyAngleHu(250).name).toBe('Homorúszög')
    expect(classifyAngleHu(360).name).toBe('Teljesszög')
  })

  it('detects collinearity, parallel/perpendicular lines, and convex vs concave polygons', () => {
    const pls = NAT_INTRO_LESSONS.find((l) => l.id === 'points-lines-segments')!
    const onLine = pls.buildScene({ A: { x: 200, y: 200 }, B: { x: 400, y: 200 }, P: { x: 300, y: 200 } }, 0)
    expect(onLine.measurements[2].value).toContain('P ∈ e')

    const lines = NAT_INTRO_LESSONS.find((l) => l.id === 'parallel-perpendicular-lines')!
    // C directly above pivot (350, 225) -> 90° perpendicular!
    const perpScene = lines.buildScene({ C: { x: 350, y: 90 } }, 0)
    expect(perpScene.measurements[0].value).toContain('Merőleges')
    // C directly right of pivot + shift 60 -> parallel!
    const parScene = lines.buildScene({ C: { x: 485, y: 225 } }, 60)
    expect(parScene.measurements[0].value).toContain('Párhuzamos')

    const shapes = NAT_INTRO_LESSONS.find((l) => l.id === 'plane-shapes-overview')!
    const convexScene = shapes.buildScene({ P: { x: 350, y: 100 } }, 5)
    expect(convexScene.measurements[0].value).toBe('Konvex')
    const concaveScene = shapes.buildScene({ P: { x: 350, y: 230 } }, 5)
    expect(concaveScene.measurements[0].value).toContain('Konkáv')
  })
})

describe('Glossary referential integrity (Fogalomgyűjtemény)', () => {
  it('ensures every glossary entry has unique ID and links only to existing interactive lessons', () => {
    const ids = new Set<string>()
    expect(GLOSSARY_ENTRIES.length).toBeGreaterThanOrEqual(45)
    for (const entry of GLOSSARY_ENTRIES) {
      expect(ids.has(entry.id)).toBe(false)
      ids.add(entry.id)
      expect(entry.lessonIds.length).toBeGreaterThan(0)
      for (const lid of entry.lessonIds) {
        expect(getLessonById(lid), `Missing lesson "${lid}" referenced by glossary "${entry.id}"`).toBeDefined()
      }
      // Guard against accidental unescaped \b or \t control chars in LaTeX strings
      expect(entry.definition.includes('\b') || entry.definition.includes('\t')).toBe(false)
      if (entry.formula) {
        expect(entry.formula.includes('\b') || entry.formula.includes('\t')).toBe(false)
      }
    }
  })
})

describe('Playful real-world stories & live interactive missions', () => {
  it('provides an everyday story and at least 2 missions for every single lesson (all 46)', () => {
    expect(LESSONS.length).toBeGreaterThanOrEqual(46)
    for (const lesson of LESSONS) {
      const guide = LESSON_PLAYFUL_GUIDES[lesson.id]
      expect(guide, `Missing playful guide for lesson "${lesson.id}"`).toBeDefined()
      expect(guide.hookTitle.length).toBeGreaterThan(5)
      expect(guide.story.length).toBeGreaterThan(20)
      expect(guide.missions.length).toBeGreaterThanOrEqual(2)
      expect(guide.story.includes('\b') || guide.story.includes('\t')).toBe(false)
    }
  })

  it('auto-detects live mission completions accurately and sanitizes stored mission keys', () => {
    const angleGuide = LESSON_PLAYFUL_GUIDES['angles-and-types']
    const baseCtx = {
      points: {},
      extraValue: 90,
      measurements: [],
      currentStep: 2,
      maxStep: 2,
      hasMovedPoint: false,
      hasMovedSlider: true,
    }
    expect(angleGuide.missions[0].check(baseCtx)).toBe(true) // 90° right angle
    expect(angleGuide.missions[1].check({ ...baseCtx, extraValue: 240 })).toBe(true) // reflex angle

    const conicLesson = NAT_3D_LESSONS.find((l) => l.id === 'conic-sections-3d')!
    const conicGuide = LESSON_PLAYFUL_GUIDES['conic-sections-3d']
    const hypScene = conicLesson.buildScene3D!(72)
    expect(
      conicGuide.missions[1].check({
        ...baseCtx,
        extraValue: 72,
        measurements: hypScene.measurements,
      })
    ).toBe(true)

    expect(
      sanitizeCompletedMissions([
        'angles-and-types:ang-90',
        'angles-and-types:ang-90',
        'bad-no-colon',
        '<script>:xss',
        42,
      ])
    ).toEqual(['angles-and-types:ang-90'])
  })
})

describe('Games Arcade & Explorer Badges (Játéksarok)', () => {
  it('scores angle estimation tiers accurately', () => {
    expect(scoreAngleGuess(90, 92).points).toBe(100)
    expect(scoreAngleGuess(120, 126).points).toBe(80)
    expect(scoreAngleGuess(60, 72).points).toBe(55)
    expect(scoreAngleGuess(180, 200).points).toBe(30)
    expect(scoreAngleGuess(45, 95).points).toBe(10)
  })

  it('links all detective riddles and 3D net challenges to valid lessons and computes badges safely', () => {
    for (const r of DETECTIVE_RIDDLES) {
      expect(getLessonById(r.lessonId), `Invalid lesson "${r.lessonId}" in riddle "${r.id}"`).toBeDefined()
    }
    for (const n of NET_CHALLENGES) {
      expect(getLessonById(n.lessonId), `Invalid lesson "${n.lessonId}" in net "${n.id}"`).toBeDefined()
    }

    const earned = computeEarnedBadgeIds({
      completedLessons: ['angles-and-types', 'golden-inner'],
      completedMissions: ['cube-net-3d:cube-flat', 'cuboid-net-3d:cub-flat', 'pyramid-net-3d:pyr-flat'],
      gameStats: { angleBest: 420, detectiveBest: 700, netBest: 500, gamesPlayed: 3 },
    })
    expect(earned).toContain('badge-angle')
    expect(earned).toContain('badge-3d')
    expect(earned).toContain('badge-golden')
    expect(earned).toContain('badge-champion')

    expect(sanitizeGameStats({ angleBest: 9999, detectiveBest: -5, netBest: 'bad', gamesPlayed: 4.9 })).toEqual({
      ...EMPTY_GAME_STATS,
      angleBest: 500,
      gamesPlayed: 4,
    })
  })
})
