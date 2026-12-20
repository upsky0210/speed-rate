import type {
  EasingType,
  ElementRenderState,
  GeometryElement,
  GeometryProblem,
  TimelineEvaluation,
} from '../types/geometry';

export function applyEasing(t: number, easing: EasingType = 'easeInOut'): number {
  const clamped = Math.max(0, Math.min(1, t));
  switch (easing) {
    case 'linear':
      return clamped;
    case 'easeOut':
      return 1 - Math.pow(1 - clamped, 3);
    case 'easeInOut':
      return clamped < 0.5
        ? 4 * clamped * clamped * clamped
        : 1 - Math.pow(-2 * clamped + 2, 3) / 2;
    case 'spring': {
      if (clamped === 0 || clamped === 1) return clamped;
      const c4 = (2 * Math.PI) / 3;
      return Math.pow(2, -9 * clamped) * Math.sin((clamped * 10 - 0.75) * c4) + 1;
    }
    default:
      return clamped;
  }
}

export function getTotalDuration(problem: GeometryProblem): number {
  return problem.steps.reduce((acc, s) => acc + Math.max(0.5, s.duration), 0);
}

export function evaluateTimeline(
  problem: GeometryProblem,
  rawTime: number
): TimelineEvaluation {
  const stepStartTimes: number[] = [];
  let cursor = 0;
  for (const step of problem.steps) {
    stepStartTimes.push(cursor);
    cursor += Math.max(0.5, step.duration);
  }
  const totalDuration = Math.max(0.5, cursor);
  const currentTime = Math.max(0, Math.min(totalDuration, rawTime));

  // Initialize every element's base render state
  const elementStates: Record<string, ElementRenderState> = {};
  for (const el of problem.elements) {
    const visible = Boolean(el.initialVisible);
    elementStates[el.id] = {
      opacity: visible ? 1 : 0,
      drawProgress: visible ? 1 : 0,
      scale: 1,
      transforms: [],
      highlightIntensity: 0,
    };
  }

  // Locate active step
  let currentStepIndex = problem.steps.length - 1;
  for (let i = 0; i < problem.steps.length; i++) {
    const start = stepStartTimes[i];
    const end = start + Math.max(0.5, problem.steps[i].duration);
    if (currentTime < end || i === problem.steps.length - 1) {
      currentStepIndex = i;
      break;
    }
  }

  let activeFormula: string | undefined;
  let activeFormulaAccent: string | undefined;

  // Replay all actions up to currentTime deterministically
  for (let i = 0; i < problem.steps.length; i++) {
    const step = problem.steps[i];
    const stepStart = stepStartTimes[i];
    if (currentTime < stepStart) break;

    if (step.formula) {
      activeFormula = step.formula;
      activeFormulaAccent = step.formulaAccent;
    }

    for (const action of step.actions) {
      const state = elementStates[action.targetId];
      if (!state) continue;

      const delay = action.delay ?? 0;
      const dur = Math.max(0.001, action.duration ?? 0.8);
      const actionStart = stepStart + delay;
      if (currentTime < actionStart) continue;

      const rawProgress = Math.max(0, Math.min(1, (currentTime - actionStart) / dur));
      const eased = applyEasing(rawProgress, action.easing ?? 'easeInOut');

      switch (action.kind) {
        case 'appear': {
          const mode = action.appearMode ?? 'fade';
          if (mode === 'draw') {
            state.opacity = Math.max(state.opacity, Math.min(1, rawProgress * 4));
            state.drawProgress = Math.max(state.drawProgress, eased);
          } else if (mode === 'pop') {
            const popEase = applyEasing(rawProgress, 'spring');
            state.opacity = Math.max(state.opacity, Math.min(1, rawProgress * 3));
            state.drawProgress = 1;
            state.scale = 0.65 + 0.35 * popEase;
          } else {
            state.opacity = Math.max(state.opacity, eased);
            state.drawProgress = 1;
          }
          break;
        }
        case 'disappear': {
          const targetOpacity = action.opacity ?? 0;
          state.opacity = state.opacity + (targetOpacity - state.opacity) * eased;
          break;
        }
        case 'translate': {
          const dx = (action.dx ?? 0) * eased;
          const dy = (action.dy ?? 0) * eased;
          state.transforms.push({ type: 'translate', x: dx, y: dy });
          break;
        }
        case 'rotate': {
          const angle = (action.angle ?? 0) * eased;
          state.transforms.push({
            type: 'rotate',
            angle,
            pivotX: action.pivotX ?? 0,
            pivotY: action.pivotY ?? 0,
          });
          break;
        }
        case 'highlight': {
          // Smooth bell curve pulse across the action duration
          if (rawProgress < 1) {
            const pulse = Math.sin(rawProgress * Math.PI * 2);
            state.highlightIntensity = Math.max(
              state.highlightIntensity,
              Math.abs(pulse) * (1 - rawProgress * 0.25)
            );
          }
          if (action.fill && rawProgress > 0 && rawProgress < 1) {
            state.fillOverride = action.fill;
          }
          if (action.stroke && rawProgress > 0 && rawProgress < 1) {
            state.strokeOverride = action.stroke;
          }
          break;
        }
        case 'setStyle': {
          if (action.fill !== undefined && rawProgress > 0.15) {
            state.fillOverride = action.fill;
          }
          if (action.stroke !== undefined && rawProgress > 0.15) {
            state.strokeOverride = action.stroke;
          }
          if (action.fillOpacity !== undefined) {
            const prev = state.fillOpacityOverride ?? 0.35;
            state.fillOpacityOverride = prev + (action.fillOpacity - prev) * eased;
          }
          if (action.opacity !== undefined) {
            state.opacity = state.opacity + (action.opacity - state.opacity) * eased;
          }
          break;
        }
      }
    }
  }

  const currentStep = problem.steps[currentStepIndex];
  const currentStepStart = stepStartTimes[currentStepIndex];
  const stepElapsed = Math.max(0, currentTime - currentStepStart);
  const stepProgress = Math.min(1, stepElapsed / Math.max(0.5, currentStep.duration));
  const isFinalReveal =
    currentStepIndex === problem.steps.length - 1 && stepProgress >= 0.45;

  return {
    totalDuration,
    currentStepIndex,
    currentStep,
    stepElapsed,
    stepProgress,
    stepStartTimes,
    elementStates,
    activeFormula,
    activeFormulaAccent,
    isFinalReveal,
  };
}

/** Build an SVG transform attribute string applying transforms in chronological order */
export function buildTransformAttr(
  state: ElementRenderState,
  centerX: number,
  centerY: number
): string | undefined {
  const parts: string[] = [];
  // SVG applies transform lists right-to-left, so reverse chronological transforms
  // so earlier transforms happen first on the geometry and later ones wrap outside.
  for (let i = state.transforms.length - 1; i >= 0; i--) {
    const tr = state.transforms[i];
    if (tr.type === 'translate') {
      parts.push(`translate(${(tr.x ?? 0).toFixed(2)} ${(tr.y ?? 0).toFixed(2)})`);
    } else if (tr.type === 'rotate') {
      parts.push(
        `rotate(${(tr.angle ?? 0).toFixed(2)} ${(tr.pivotX ?? centerX).toFixed(2)} ${(tr.pivotY ?? centerY).toFixed(2)})`
      );
    }
  }
  if (Math.abs(state.scale - 1) > 0.002) {
    parts.push(
      `translate(${centerX.toFixed(2)} ${centerY.toFixed(2)}) scale(${state.scale.toFixed(3)}) translate(${(-centerX).toFixed(2)} ${(-centerY).toFixed(2)})`
    );
  }
  return parts.length > 0 ? parts.join(' ') : undefined;
}

/** Compute centroid/anchor of an element for pop scaling */
export function getElementCenter(el: GeometryElement): [number, number] {
  switch (el.type) {
    case 'polygon': {
      if (el.points.length === 0) return [320, 200];
      const sx = el.points.reduce((acc, p) => acc + p[0], 0);
      const sy = el.points.reduce((acc, p) => acc + p[1], 0);
      return [sx / el.points.length, sy / el.points.length];
    }
    case 'rect':
      return [el.x + el.width / 2, el.y + el.height / 2];
    case 'circle':
    case 'sector':
      return [el.cx, el.cy];
    case 'line':
    case 'dimension':
      return [(el.x1 + el.x2) / 2, (el.y1 + el.y2) / 2];
    case 'rightAngle':
    case 'label':
      return [el.x, el.y];
    case 'path':
      return [320, 200];
  }
}

/** Build SVG path for a circular sector (0 deg = 3 o'clock, clockwise) */
export function buildSectorPath(
  cx: number,
  cy: number,
  r: number,
  startDeg: number,
  endDeg: number
): string {
  const startRad = (startDeg * Math.PI) / 180;
  const endRad = (endDeg * Math.PI) / 180;
  const x1 = cx + r * Math.cos(startRad);
  const y1 = cy + r * Math.sin(startRad);
  const x2 = cx + r * Math.cos(endRad);
  const y2 = cy + r * Math.sin(endRad);
  let sweep = endDeg - startDeg;
  while (sweep < 0) sweep += 360;
  const largeArc = sweep > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1.toFixed(2)} ${y1.toFixed(2)} A ${r} ${r} 0 ${largeArc} 1 ${x2.toFixed(2)} ${y2.toFixed(2)} Z`;
}

/** Compute approximate perimeter for draw-on dash animation */
export function estimatePathLength(el: GeometryElement): number {
  switch (el.type) {
    case 'line':
      return Math.hypot(el.x2 - el.x1, el.y2 - el.y1);
    case 'rect':
      return 2 * (el.width + el.height);
    case 'circle':
      return 2 * Math.PI * el.r;
    case 'polygon': {
      let len = 0;
      for (let i = 0; i < el.points.length; i++) {
        const [x1, y1] = el.points[i];
        const [x2, y2] = el.points[(i + 1) % el.points.length];
        len += Math.hypot(x2 - x1, y2 - y1);
      }
      return Math.max(1, len);
    }
    case 'sector': {
      const sweep = Math.abs(el.endAngle - el.startAngle);
      return 2 * el.r + (2 * Math.PI * el.r * sweep) / 360;
    }
    case 'path':
      return 1200;
    default:
      return 200;
  }
}
