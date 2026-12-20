import React from 'react';
import type {
  FillPattern,
  GeometryElement,
  GeometryProblem,
  TimelineEvaluation,
} from '../types/geometry';
import {
  buildSectorPath,
  buildTransformAttr,
  estimatePathLength,
  getElementCenter,
} from '../engine/timeline';

interface GeometryStageProps {
  problem: GeometryProblem;
  evaluation: TimelineEvaluation;
}

function resolveFill(fill?: string, pattern?: FillPattern): string {
  if (pattern === 'hatch') return 'url(#geo-hatch-blue)';
  if (pattern === 'hatch-warm') return 'url(#geo-hatch-warm)';
  if (pattern === 'dots') return 'url(#geo-dots)';
  return fill ?? 'none';
}

export const GeometryStage: React.FC<GeometryStageProps> = ({
  problem,
  evaluation,
}) => {
  const width = problem.viewBox?.width ?? 640;
  const height = problem.viewBox?.height ?? 400;

  // Sort elements by zIndex stably
  const sortedElements = React.useMemo(() => {
    return [...problem.elements].sort((a, b) => (a.zIndex ?? 0) - (b.zIndex ?? 0));
  }, [problem.elements]);

  const renderElement = (el: GeometryElement) => {
    const state = evaluation.elementStates[el.id];
    if (!state || state.opacity <= 0.005) return null;

    const [cx, cy] = getElementCenter(el);
    const transform = buildTransformAttr(state, cx, cy);
    const filter =
      state.highlightIntensity > 0.15 ? 'url(#geo-glow)' : undefined;

    switch (el.type) {
      case 'polygon': {
        const pts = el.points.map(([x, y]) => `${x},${y}`).join(' ');
        const fill = state.fillOverride ?? resolveFill(el.fill, el.pattern);
        const fillOpacity =
          state.fillOpacityOverride ??
          (el.fillOpacity !== undefined ? el.fillOpacity : fill === 'none' ? 0 : 0.35);
        const stroke = state.strokeOverride ?? el.stroke ?? '#1e293b';
        const strokeWidth =
          (el.strokeWidth ?? 2.5) + state.highlightIntensity * 2.2;
        const perim = estimatePathLength(el);
        const dashArray = el.dashed
          ? '7 5'
          : state.drawProgress < 0.99
          ? `${perim}`
          : undefined;
        const dashOffset =
          !el.dashed && state.drawProgress < 0.99
            ? perim * (1 - state.drawProgress)
            : undefined;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            {el.pattern && el.pattern !== 'none' && el.fill && (
              <polygon
                points={pts}
                fill={state.fillOverride ?? el.fill}
                fillOpacity={fillOpacity * 0.65}
                stroke="none"
              />
            )}
            <polygon
              points={pts}
              fill={fill}
              fillOpacity={
                state.drawProgress < 0.99
                  ? fillOpacity * Math.max(0, (state.drawProgress - 0.35) / 0.65)
                  : fillOpacity
              }
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
            />
          </g>
        );
      }

      case 'rect': {
        const fill = state.fillOverride ?? resolveFill(el.fill, el.pattern);
        const fillOpacity =
          state.fillOpacityOverride ??
          (el.fillOpacity !== undefined ? el.fillOpacity : fill === 'none' ? 0 : 0.35);
        const stroke = state.strokeOverride ?? el.stroke ?? '#1e293b';
        const strokeWidth =
          (el.strokeWidth ?? 2.5) + state.highlightIntensity * 2.2;
        const perim = estimatePathLength(el);
        const dashArray = el.dashed
          ? '7 5'
          : state.drawProgress < 0.99
          ? `${perim}`
          : undefined;
        const dashOffset =
          !el.dashed && state.drawProgress < 0.99
            ? perim * (1 - state.drawProgress)
            : undefined;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            {el.pattern && el.pattern !== 'none' && el.fill && (
              <rect
                x={el.x}
                y={el.y}
                width={el.width}
                height={el.height}
                rx={el.rx ?? 0}
                fill={state.fillOverride ?? el.fill}
                fillOpacity={fillOpacity * 0.65}
                stroke="none"
              />
            )}
            <rect
              x={el.x}
              y={el.y}
              width={el.width}
              height={el.height}
              rx={el.rx ?? 0}
              fill={fill}
              fillOpacity={fillOpacity}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
            />
          </g>
        );
      }

      case 'circle': {
        const fill = state.fillOverride ?? resolveFill(el.fill, el.pattern);
        const fillOpacity =
          state.fillOpacityOverride ??
          (el.fillOpacity !== undefined ? el.fillOpacity : fill === 'none' ? 0 : 0.3);
        const stroke = state.strokeOverride ?? el.stroke ?? '#1e293b';
        const strokeWidth =
          (el.strokeWidth ?? 2.5) + state.highlightIntensity * 2.2;
        const perim = estimatePathLength(el);
        const dashArray = el.dashed
          ? '7 5'
          : state.drawProgress < 0.99
          ? `${perim}`
          : undefined;
        const dashOffset =
          !el.dashed && state.drawProgress < 0.99
            ? perim * (1 - state.drawProgress)
            : undefined;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            <circle
              cx={el.cx}
              cy={el.cy}
              r={el.r}
              fill={fill}
              fillOpacity={fillOpacity}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={dashArray}
              strokeDashoffset={dashOffset}
            />
          </g>
        );
      }

      case 'sector': {
        const d = buildSectorPath(
          el.cx,
          el.cy,
          el.r,
          el.startAngle,
          el.endAngle
        );
        const fill = state.fillOverride ?? resolveFill(el.fill, el.pattern);
        const fillOpacity =
          state.fillOpacityOverride ??
          (el.fillOpacity !== undefined ? el.fillOpacity : 0.38);
        const stroke = state.strokeOverride ?? el.stroke ?? '#2563eb';
        const strokeWidth =
          (el.strokeWidth ?? 2.5) + state.highlightIntensity * 2.2;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            {el.pattern && el.pattern !== 'none' && el.fill && (
              <path
                d={d}
                fill={state.fillOverride ?? el.fill}
                fillOpacity={fillOpacity * 0.65}
                stroke="none"
              />
            )}
            <path
              d={d}
              fill={fill}
              fillOpacity={fillOpacity}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeLinejoin="round"
            />
          </g>
        );
      }

      case 'path': {
        const fill = state.fillOverride ?? resolveFill(el.fill, el.pattern);
        const fillOpacity =
          state.fillOpacityOverride ??
          (el.fillOpacity !== undefined ? el.fillOpacity : fill === 'none' ? 0 : 0.4);
        const stroke = state.strokeOverride ?? el.stroke ?? '#1e293b';
        const strokeWidth =
          (el.strokeWidth ?? 2.5) + state.highlightIntensity * 2.2;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            {el.pattern && el.pattern !== 'none' && el.fill && (
              <path
                d={el.d}
                fill={state.fillOverride ?? el.fill}
                fillOpacity={fillOpacity * 0.65}
                stroke="none"
              />
            )}
            <path
              d={el.d}
              fill={fill}
              fillOpacity={fillOpacity}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={el.dashed ? '7 5' : undefined}
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          </g>
        );
      }

      case 'line': {
        const stroke = state.strokeOverride ?? el.stroke ?? '#ef4444';
        const strokeWidth =
          (el.strokeWidth ?? 2.8) + state.highlightIntensity * 1.8;
        const dx = el.x2 - el.x1;
        const dy = el.y2 - el.y1;
        const curX2 = el.x1 + dx * state.drawProgress;
        const curY2 = el.y1 + dy * state.drawProgress;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            <line
              x1={el.x1}
              y1={el.y1}
              x2={curX2}
              y2={curY2}
              stroke={stroke}
              strokeWidth={strokeWidth}
              strokeDasharray={el.dashed ? '8 5' : undefined}
              strokeLinecap="round"
              markerStart={el.arrowStart ? 'url(#geo-arrow-start)' : undefined}
              markerEnd={
                el.arrowEnd && state.drawProgress > 0.85
                  ? 'url(#geo-arrow-end)'
                  : undefined
              }
            />
          </g>
        );
      }

      case 'rightAngle': {
        const s = el.size ?? 14;
        const [u1x, u1y] = el.dir1;
        const [u2x, u2y] = el.dir2;
        const p1x = el.x + u1x * s;
        const p1y = el.y + u1y * s;
        const p2x = p1x + u2x * s;
        const p2y = p1y + u2y * s;
        const p3x = el.x + u2x * s;
        const p3y = el.y + u2y * s;

        return (
          <g key={el.id} opacity={state.opacity} transform={transform}>
            <polyline
              points={`${p1x},${p1y} ${p2x},${p2y} ${p3x},${p3y}`}
              fill="none"
              stroke={el.stroke ?? '#ef4444'}
              strokeWidth={2}
              strokeLinejoin="miter"
            />
          </g>
        );
      }

      case 'dimension': {
        const color = state.strokeOverride ?? el.color ?? '#0f172a';
        const offset = el.offset ?? 24;
        const dx = el.x2 - el.x1;
        const dy = el.y2 - el.y1;
        const len = Math.max(1, Math.hypot(dx, dy));
        // Unit normal vector
        const nx = -dy / len;
        const ny = dx / len;

        const ax1 = el.x1 + nx * offset;
        const ay1 = el.y1 + ny * offset;
        const ax2 = el.x2 + nx * offset;
        const ay2 = el.y2 + ny * offset;
        const mx = (ax1 + ax2) / 2;
        const my = (ay1 + ay2) / 2;
        const pillW = Math.max(46, el.label.length * 10 + 18);

        return (
          <g key={el.id} opacity={state.opacity} transform={transform}>
            {/* Extension ticks */}
            <line
              x1={el.x1 + nx * (offset * 0.25)}
              y1={el.y1 + ny * (offset * 0.25)}
              x2={ax1 + nx * (offset >= 0 ? 5 : -5)}
              y2={ay1 + ny * (offset >= 0 ? 5 : -5)}
              stroke={color}
              strokeWidth={1.3}
              strokeOpacity={0.55}
            />
            <line
              x1={el.x2 + nx * (offset * 0.25)}
              y1={el.y2 + ny * (offset * 0.25)}
              x2={ax2 + nx * (offset >= 0 ? 5 : -5)}
              y2={ay2 + ny * (offset >= 0 ? 5 : -5)}
              stroke={color}
              strokeWidth={1.3}
              strokeOpacity={0.55}
            />
            {/* Main dimension line */}
            <line
              x1={ax1}
              y1={ay1}
              x2={ax2}
              y2={ay2}
              stroke={color}
              strokeWidth={1.8}
              strokeDasharray="3 3"
            />
            <circle cx={ax1} cy={ay1} r={3} fill={color} />
            <circle cx={ax2} cy={ay2} r={3} fill={color} />
            {/* Label pill */}
            <rect
              x={mx - pillW / 2}
              y={my - 13}
              width={pillW}
              height={26}
              rx={13}
              fill="#ffffff"
              stroke={color}
              strokeWidth={1.6}
              filter="url(#geo-shadow-sm)"
            />
            <text
              x={mx}
              y={my + 5}
              textAnchor="middle"
              fill={color}
              fontSize={13.5}
              fontWeight={700}
              fontFamily="'Noto Sans TC', system-ui, sans-serif"
            >
              {el.label}
            </text>
          </g>
        );
      }

      case 'label': {
        const fontSize = el.fontSize ?? 16;
        const color = state.fillOverride ?? el.color ?? '#0f172a';
        const padX = 10;
        const padY = 6;
        const estWidth = Math.max(28, el.text.length * fontSize * 0.72 + padX * 2);
        const estHeight = fontSize + padY * 2;
        const align = el.align ?? 'middle';
        const rectX =
          align === 'middle'
            ? el.x - estWidth / 2
            : align === 'start'
            ? el.x - padX
            : el.x - estWidth + padX;

        return (
          <g
            key={el.id}
            opacity={state.opacity}
            transform={transform}
            filter={filter}
          >
            {el.bgColor && (
              <rect
                x={rectX}
                y={el.y - estHeight / 2 - 2}
                width={estWidth}
                height={estHeight}
                rx={estHeight / 2}
                fill={el.bgColor}
                stroke={color}
                strokeOpacity={0.25}
                strokeWidth={1.2}
                filter="url(#geo-shadow-sm)"
              />
            )}
            <text
              x={el.x}
              y={el.y + fontSize * 0.33}
              textAnchor={align}
              fill={color}
              fontSize={fontSize}
              fontWeight={el.bold === false ? 500 : 700}
              fontFamily="'Noto Sans TC', system-ui, sans-serif"
            >
              {el.text}
            </text>
          </g>
        );
      }
    }
  };

  return (
    <div className="stage-shell">
      {/* Top chapter & formula HUD */}
      <div className="stage-hud-top">
        <div className="chapter-pill">
          <span className="chapter-dot" />
          <span className="chapter-index">
            {evaluation.currentStepIndex + 1} / {problem.steps.length}
          </span>
          <span className="chapter-title">{evaluation.currentStep.title}</span>
        </div>

        {evaluation.activeFormula && (
          <div
            className="formula-pill"
            style={{
              borderColor: evaluation.activeFormulaAccent ?? '#4f46e5',
              color: evaluation.activeFormulaAccent ?? '#312e81',
            }}
          >
            {evaluation.activeFormula}
          </div>
        )}
      </div>

      {/* Main animated geometry SVG canvas */}
      <svg
        className="stage-svg"
        viewBox={`0 0 ${width} ${height}`}
        preserveAspectRatio="xMidYMid meet"
        role="img"
        aria-label={problem.title}
      >
        <defs>
          {/* Subtle notebook grid */}
          <pattern
            id="geo-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="0.8"
            />
          </pattern>

          {/* Diagonal blue shading for shaded areas */}
          <pattern
            id="geo-hatch-blue"
            width="10"
            height="10"
            patternTransform="rotate(45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#2563eb"
              strokeWidth="2.4"
              strokeOpacity="0.45"
            />
          </pattern>

          {/* Diagonal amber/orange shading */}
          <pattern
            id="geo-hatch-warm"
            width="10"
            height="10"
            patternTransform="rotate(-45 0 0)"
            patternUnits="userSpaceOnUse"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="10"
              stroke="#ea580c"
              strokeWidth="2.4"
              strokeOpacity="0.5"
            />
          </pattern>

          {/* Polka dots pattern */}
          <pattern
            id="geo-dots"
            width="12"
            height="12"
            patternUnits="userSpaceOnUse"
          >
            <circle cx="4" cy="4" r="1.8" fill="#10b981" fillOpacity="0.45" />
          </pattern>

          {/* Arrowhead markers */}
          <marker
            id="geo-arrow-end"
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#ef4444" />
          </marker>
          <marker
            id="geo-arrow-start"
            viewBox="0 0 10 10"
            refX="2"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto"
          >
            <path d="M 10 1 L 0 5 L 10 9 z" fill="#ef4444" />
          </marker>

          {/* Soft glow for highlights */}
          <filter id="geo-glow" x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow
              dx="0"
              dy="0"
              stdDeviation="5"
              floodColor="#f59e0b"
              floodOpacity="0.7"
            />
          </filter>

          <filter id="geo-shadow-sm" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow
              dx="0"
              dy="2"
              stdDeviation="2.5"
              floodColor="#0f172a"
              floodOpacity="0.12"
            />
          </filter>
        </defs>

        {/* Clean warm graph-paper background */}
        <rect x="0" y="0" width={width} height={height} fill="#fafbfe" />
        <rect x="0" y="0" width={width} height={height} fill="url(#geo-grid)" />

        {/* Dynamic elements */}
        {sortedElements.map(renderElement)}
      </svg>

      {/* Final Answer Celebration Badge */}
      {evaluation.isFinalReveal && (
        <div className="answer-reveal-badge">
          <span className="answer-reveal-label">答案揭曉</span>
          <span className="answer-reveal-value">{problem.answer}</span>
        </div>
      )}

      {/* Video-style Dynamic Subtitle Overlay */}
      <div className="stage-subtitle-bar">
        <p className="stage-subtitle-text">{evaluation.currentStep.narration}</p>
      </div>
    </div>
  );
};
