export interface Vec2 {
  x: number
  y: number
}

export interface Vec3 {
  x: number
  y: number
  z: number
}

export interface Camera3DConfig {
  yaw: number
  pitch: number
  distance: number
  scale: number
}

export type ElementStyle =
  | 'primary'
  | 'gold'
  | 'emerald'
  | 'violet'
  | 'crimson'
  | 'construction'
  | 'muted'

export interface BaseElement {
  id: string
  step: number
  style?: ElementStyle
}

export interface SegmentElement extends BaseElement {
  kind: 'segment'
  a: Vec2
  b: Vec2
  dashed?: boolean
  width?: number
  label?: string
  labelOffset?: Vec2
  ticks?: 1 | 2 | 3
}

export interface LineElement extends BaseElement {
  kind: 'line'
  a: Vec2
  b: Vec2
  ray?: boolean
  dashed?: boolean
  width?: number
}

export interface CircleElement extends BaseElement {
  kind: 'circle'
  center: Vec2
  r: number
  dashed?: boolean
  width?: number
  fill?: string
}

export interface ArcElement extends BaseElement {
  kind: 'arc'
  center: Vec2
  r: number
  startAngle: number
  endAngle: number
  ccw?: boolean
  dashed?: boolean
  width?: number
  fill?: string
  closed?: boolean
}

export interface PolygonElement extends BaseElement {
  kind: 'polygon'
  points: Vec2[]
  fill?: string
  dashed?: boolean
  width?: number
  label?: string
  labelPos?: Vec2
}

export interface PointElement extends BaseElement {
  kind: 'point'
  p: Vec2
  label?: string
  labelOffset?: Vec2
  radius?: number
  draggableId?: string
}

export interface RightAngleElement extends BaseElement {
  kind: 'rightAngle'
  vertex: Vec2
  p1: Vec2
  p2: Vec2
  size?: number
}

export interface AngleArcElement extends BaseElement {
  kind: 'angleArc'
  vertex: Vec2
  p1: Vec2
  p2: Vec2
  r?: number
  label?: string
  fill?: string
}

export interface TextElement extends BaseElement {
  kind: 'text'
  p: Vec2
  text: string
  size?: number
  align?: 'start' | 'middle' | 'end'
  italic?: boolean
}

export type SceneElement =
  | SegmentElement
  | LineElement
  | CircleElement
  | ArcElement
  | PolygonElement
  | PointElement
  | RightAngleElement
  | AngleArcElement
  | TextElement

// =========================================================================
// 3D Declarative Scene Primitives (Phase 2 — Viewport3D)
// =========================================================================

export interface Face3DElement extends BaseElement {
  kind: 'face3d'
  points: Vec3[]
  fill?: string
  opacity?: number
  stroke?: boolean
}

export interface Segment3DElement extends BaseElement {
  kind: 'segment3d'
  a: Vec3
  b: Vec3
  dashed?: boolean
  width?: number
  label?: string
  alwaysOnTop?: boolean
}

export interface Curve3DElement extends BaseElement {
  kind: 'curve3d'
  points: Vec3[]
  closed?: boolean
  fill?: string
  dashed?: boolean
  width?: number
  alwaysOnTop?: boolean
}

export interface Point3DElement extends BaseElement {
  kind: 'point3d'
  p: Vec3
  label?: string
  radius?: number
  alwaysOnTop?: boolean
}

export interface Text3DElement extends BaseElement {
  kind: 'text3d'
  p: Vec3
  text: string
  size?: number
}

export type Scene3DElement =
  | Face3DElement
  | Segment3DElement
  | Curve3DElement
  | Point3DElement
  | Text3DElement

export interface Measurement {
  label: string
  value: string
  accent?: 'gold' | 'blue' | 'emerald' | 'violet' | 'crimson' | 'default'
  note?: string
}

export interface ConstructionStep {
  title: string
  description: string
  math?: string
  tip?: string
}

export interface ProofStep {
  title: string
  explanation: string
  math?: string
  relatedStep?: number
}

export interface QuizQuestion {
  question: string
  math?: string
  options: string[]
  correctIndex: number
  explanation: string
}

export interface ControlPointDef {
  id: string
  label: string
  hint?: string
  constrain?: (pos: Vec2, current: Record<string, Vec2>) => Vec2
}

export interface ExtraSliderDef {
  label: string
  min: number
  max: number
  step: number
  defaultValue: number
  unit?: string
  formatValue?: (val: number) => string
}

export type SchoolStage = 'altalanos' | 'kozepiskola'

export interface CurriculumInfo {
  stage: SchoolStage
  gradeLabel: string
  natFocus: string
  examTag?: 'Bevezető alap' | 'Alapozás' | 'Felvételi' | 'Középszintű érettségi' | 'Emelt érettségi'
  prerequisiteIds?: string[]
}

export interface Lesson {
  id: string
  categoryId: string
  title: string
  shortTitle: string
  subtitle: string
  difficulty: 'Alap' | 'Közép' | 'Haladó'
  durationMin: number
  summary: string
  curriculum?: CurriculumInfo
  /** Defaults to '2d'; set '3d' to render via interactive orbit Viewport3D */
  mode?: '2d' | '3d'
  initialCamera3D?: Camera3DConfig
  viewBox: { width: number; height: number }
  initialPoints: Record<string, Vec2>
  controlPoints: ControlPointDef[]
  extraSlider?: ExtraSliderDef
  steps: ConstructionStep[]
  buildScene: (
    pts: Record<string, Vec2>,
    extraValue: number
  ) => {
    elements: SceneElement[]
    measurements: Measurement[]
  }
  buildScene3D?: (extraValue: number) => {
    elements: Scene3DElement[]
    measurements: Measurement[]
  }
  proofIntro: string
  proofSteps: ProofStep[]
  proofConclusion: string
  funFacts: { title: string; body: string }[]
  tryItPrompts: string[]
  quiz: QuizQuestion[]
}

export interface Category {
  id: string
  stage: SchoolStage
  gradeBadge: string
  title: string
  shortTitle: string
  description: string
  methodology: string
  accent: 'gold' | 'blue' | 'emerald' | 'violet' | 'rose'
  badge: string
}
