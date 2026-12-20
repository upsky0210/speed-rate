export type GradeLevel = 'elementary' | 'junior_high';

export type EasingType = 'linear' | 'easeOut' | 'easeInOut' | 'spring';

export type FillPattern = 'none' | 'hatch' | 'hatch-warm' | 'dots';

interface BaseElement {
  id: string;
  initialVisible?: boolean;
  zIndex?: number;
}

export interface PolygonElement extends BaseElement {
  type: 'polygon';
  points: [number, number][];
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  pattern?: FillPattern;
}

export interface RectElement extends BaseElement {
  type: 'rect';
  x: number;
  y: number;
  width: number;
  height: number;
  rx?: number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  pattern?: FillPattern;
}

export interface CircleElement extends BaseElement {
  type: 'circle';
  cx: number;
  cy: number;
  r: number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  pattern?: FillPattern;
}

export interface SectorElement extends BaseElement {
  type: 'sector';
  cx: number;
  cy: number;
  r: number;
  /** Angle in degrees (0 = 3 o'clock, increases clockwise in SVG coords) */
  startAngle: number;
  endAngle: number;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  pattern?: FillPattern;
}

export interface PathElement extends BaseElement {
  type: 'path';
  d: string;
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  pattern?: FillPattern;
}

export interface LineElement extends BaseElement {
  type: 'line';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  stroke?: string;
  strokeWidth?: number;
  dashed?: boolean;
  arrowStart?: boolean;
  arrowEnd?: boolean;
}

export interface RightAngleElement extends BaseElement {
  type: 'rightAngle';
  /** Vertex coordinates */
  x: number;
  y: number;
  /** Unit direction vector along first leg */
  dir1: [number, number];
  /** Unit direction vector along second leg */
  dir2: [number, number];
  size?: number;
  stroke?: string;
}

export interface DimensionElement extends BaseElement {
  type: 'dimension';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  label: string;
  /** Perpendicular offset in pixels */
  offset?: number;
  color?: string;
}

export interface LabelElement extends BaseElement {
  type: 'label';
  x: number;
  y: number;
  text: string;
  color?: string;
  bgColor?: string;
  fontSize?: number;
  bold?: boolean;
  align?: 'middle' | 'start' | 'end';
}

export type GeometryElement =
  | PolygonElement
  | RectElement
  | CircleElement
  | SectorElement
  | PathElement
  | LineElement
  | RightAngleElement
  | DimensionElement
  | LabelElement;

export interface StepAction {
  targetId: string;
  kind: 'appear' | 'disappear' | 'translate' | 'rotate' | 'highlight' | 'setStyle';
  /** Delay from step start in seconds */
  delay?: number;
  /** Action animation duration in seconds */
  duration?: number;
  easing?: EasingType;
  /** For appear: 'fade' | 'draw' | 'pop' */
  appearMode?: 'fade' | 'draw' | 'pop';
  /** For translate: delta x, y */
  dx?: number;
  dy?: number;
  /** For rotate: delta angle in degrees around pivot */
  angle?: number;
  pivotX?: number;
  pivotY?: number;
  /** For setStyle / highlight */
  fill?: string;
  fillOpacity?: number;
  stroke?: string;
  opacity?: number;
}

export interface AnimationStep {
  id: string;
  title: string;
  narration: string;
  /** Duration of this scene beat in seconds */
  duration: number;
  formula?: string;
  formulaAccent?: string;
  actions: StepAction[];
}

export interface FormulaSummaryStep {
  label: string;
  expression: string;
  result: string;
  color?: string;
}

export interface GeometryProblem {
  id: string;
  title: string;
  grade: GradeLevel;
  gradeLabel: string;
  strategy: string;
  statement: string;
  answer: string;
  keyTakeaway: string;
  formulaSteps: FormulaSummaryStep[];
  viewBox?: { width: number; height: number };
  elements: GeometryElement[];
  steps: AnimationStep[];
  sourceImage?: string;
}

export interface ComputedTransform {
  type: 'translate' | 'rotate';
  x?: number;
  y?: number;
  angle?: number;
  pivotX?: number;
  pivotY?: number;
}

export interface ElementRenderState {
  opacity: number;
  drawProgress: number;
  scale: number;
  transforms: ComputedTransform[];
  highlightIntensity: number;
  fillOverride?: string;
  fillOpacityOverride?: number;
  strokeOverride?: string;
}

export interface TimelineEvaluation {
  totalDuration: number;
  currentStepIndex: number;
  currentStep: AnimationStep;
  stepElapsed: number;
  stepProgress: number;
  stepStartTimes: number[];
  elementStates: Record<string, ElementRenderState>;
  activeFormula?: string;
  activeFormulaAccent?: string;
  isFinalReveal: boolean;
}
