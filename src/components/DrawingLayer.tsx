import { memo } from "react";
import type { Drawing, Tool } from "../types";
import { pctToCourt } from "../lib/courtGeometry";

interface DrawingLayerProps {
  drawings: Drawing[];
  activeDrawing: Drawing | null;
  tool: Tool;
  onEraseDrawing: (id: string) => void;
}

function drawingPathD(d: Drawing): string {
  const [a, b] = d.points;
  const start = pctToCourt(a);
  const end = pctToCourt(b);
  if (!d.curvature) {
    return `M ${start.x} ${start.y} L ${end.x} ${end.y}`;
  }
  const mx = (start.x + end.x) / 2;
  const my = (start.y + end.y) / 2;
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;
  const cx = mx + nx * d.curvature;
  const cy = my + ny * d.curvature;
  return `M ${start.x} ${start.y} Q ${cx} ${cy} ${end.x} ${end.y}`;
}

export const DrawingLayer = memo(function DrawingLayer({
  drawings,
  activeDrawing,
  tool,
  onEraseDrawing,
}: DrawingLayerProps) {
  const eraseMode = tool === "eraser";
  const renderDrawing = (d: Drawing, isActive: boolean) => {
    const markerEnd = d.kind === "arrow" ? "url(#arrowHead)" : undefined;
    return (
      <path
        key={d.id}
        d={drawingPathD(d)}
        stroke={d.color}
        strokeWidth={d.thickness}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
        markerEnd={markerEnd}
        style={{
          cursor: eraseMode ? "pointer" : "default",
          pointerEvents: isActive ? "none" : eraseMode ? "stroke" : "none",
        }}
        onPointerDown={
          eraseMode && !isActive
            ? (e) => {
                e.stopPropagation();
                onEraseDrawing(d.id);
              }
            : undefined
        }
      />
    );
  };

  return (
    <>
      <defs>
        <marker
          id="arrowHead"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="5"
          markerHeight="5"
          orient="auto-start-reverse"
          markerUnits="strokeWidth"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="context-stroke" />
        </marker>
      </defs>
      <g>
        {drawings.map((d) => renderDrawing(d, false))}
        {activeDrawing ? renderDrawing(activeDrawing, true) : null}
      </g>
    </>
  );
});
