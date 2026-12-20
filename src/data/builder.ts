import type {
  AnimationStep,
  FormulaSummaryStep,
  GeometryElement,
  GeometryProblem,
  GradeLevel,
  StepAction,
} from '../types/geometry';

export const C = {
  blue: '#2563eb',
  pink: '#db2777',
  green: '#059669',
  purple: '#7c3aed',
  orange: '#ea580c',
  red: '#dc2626',
  dark: '#0f172a',
  gray: '#64748b',
};

interface LabelOpts {
  color?: string;
  size?: number;
  bg?: string;
  align?: 'middle' | 'start' | 'end';
  z?: number;
}

/** Collects scene elements with short helper methods. */
export class B {
  els: GeometryElement[] = [];

  label(id: string, x: number, y: number, text: string, o: LabelOpts = {}) {
    this.els.push({
      type: 'label',
      id,
      x,
      y,
      text,
      color: o.color ?? C.dark,
      fontSize: o.size ?? 18,
      bgColor: o.bg,
      align: o.align,
      zIndex: o.z ?? 3,
    });
    return this;
  }

  line(
    id: string,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    o: { color?: string; w?: number; dashed?: boolean; arrow?: boolean; z?: number } = {}
  ) {
    this.els.push({
      type: 'line',
      id,
      x1,
      y1,
      x2,
      y2,
      stroke: o.color ?? C.gray,
      strokeWidth: o.w ?? 3,
      dashed: o.dashed,
      arrowEnd: o.arrow,
      zIndex: o.z ?? 1,
    });
    return this;
  }

  rect(
    id: string,
    x: number,
    y: number,
    width: number,
    height: number,
    o: { fill?: string; stroke?: string; op?: number; rx?: number; w?: number; z?: number } = {}
  ) {
    this.els.push({
      type: 'rect',
      id,
      x,
      y,
      width,
      height,
      rx: o.rx ?? 12,
      fill: o.fill ?? '#ffffff',
      fillOpacity: o.op ?? 0.9,
      stroke: o.stroke ?? C.gray,
      strokeWidth: o.w ?? 2.5,
      zIndex: o.z ?? 1,
    });
    return this;
  }

  polygon(id: string, points: [number, number][], fill: string, stroke: string, op = 0.5) {
    this.els.push({
      type: 'polygon',
      id,
      points,
      fill,
      fillOpacity: op,
      stroke,
      strokeWidth: 2.5,
      zIndex: 0,
    });
    return this;
  }

  dot(id: string, cx: number, cy: number, r: number, color: string, z = 4) {
    this.els.push({
      type: 'circle',
      id,
      cx,
      cy,
      r,
      fill: color,
      fillOpacity: 1,
      stroke: '#ffffff',
      strokeWidth: 2.5,
      zIndex: z,
    });
    return this;
  }

  /** A runner token = coloured disc (id) + name label (id + 't'). */
  runner(id: string, x: number, y: number, color: string, text: string) {
    this.dot(id, x, y, 19, color, 6);
    this.label(id + 't', x, y, text, { color: '#ffffff', size: 17, z: 7 });
    return this;
  }
}

// ---------- action helpers ----------
export const show = (
  id: string,
  delay = 0,
  duration = 0.6,
  mode: 'fade' | 'draw' | 'pop' = 'fade'
): StepAction => ({ targetId: id, kind: 'appear', delay, duration, appearMode: mode });

export const showAll = (ids: string[], delay = 0, gap = 0.3): StepAction[] =>
  ids.map((id, i) => show(id, delay + i * gap));

export const draw = (id: string, delay = 0, duration = 1): StepAction =>
  show(id, delay, duration, 'draw');

export const pop = (id: string, delay = 0): StepAction => show(id, delay, 0.6, 'pop');

export const hide = (id: string, delay = 0, duration = 0.4): StepAction => ({
  targetId: id,
  kind: 'disappear',
  delay,
  duration,
  opacity: 0,
});

export const hideAll = (ids: string[], delay = 0): StepAction[] => ids.map((i) => hide(i, delay));

export const hl = (id: string, delay = 0, duration = 1.4): StepAction => ({
  targetId: id,
  kind: 'highlight',
  delay,
  duration,
});

/** Move a single element linearly. */
export const mv1 = (id: string, dx: number, delay: number, duration: number, dy = 0): StepAction => ({
  targetId: id,
  kind: 'translate',
  dx,
  dy,
  delay,
  duration,
  easing: 'linear',
});

/** Move a runner token (disc + label) together. */
export const mv = (id: string, dx: number, delay: number, duration: number, dy = 0): StepAction[] => [
  mv1(id, dx, delay, duration, dy),
  mv1(id + 't', dx, delay, duration, dy),
];

/** Flash a message label, then fade it before the next one. */
export const flash = (id: string, at: number, keep: number): StepAction[] => [
  show(id, at, 0.4),
  hide(id, at + keep, 0.3),
];

export const step = (
  id: string,
  title: string,
  narration: string,
  duration: number,
  actions: (StepAction | StepAction[])[],
  formula?: string,
  accent?: string
): AnimationStep => ({
  id,
  title,
  narration,
  duration,
  formula,
  formulaAccent: accent,
  actions: actions.flat(),
});

export interface ProblemSpec {
  id: string;
  title: string;
  grade: GradeLevel;
  topic: string;
  source: string;
  statement: string;
  answer: string;
  keyTakeaway: string;
  formulaSteps: FormulaSummaryStep[];
  b: B;
  steps: AnimationStep[];
}

export function problem(s: ProblemSpec): GeometryProblem {
  return {
    id: s.id,
    title: s.title,
    grade: s.grade,
    gradeLabel: s.grade === 'elementary' ? `國小・${s.source}` : `國中・${s.source}`,
    strategy: s.topic,
    statement: s.statement,
    answer: s.answer,
    keyTakeaway: s.keyTakeaway,
    formulaSteps: s.formulaSteps,
    viewBox: { width: 800, height: 520 },
    elements: s.b.els,
    steps: s.steps,
  };
}
