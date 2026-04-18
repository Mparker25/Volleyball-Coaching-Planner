import { forwardRef, type PointerEvent as ReactPointerEvent } from "react";
import { COURT, VIEWBOX_ATTR } from "../lib/courtGeometry";
import { DrawingLayer } from "./DrawingLayer";
import { PlayerToken } from "./PlayerToken";
import type { Drawing, Placement, Player, Tool } from "../types";

interface CourtProps {
  placements: Placement[];
  roster: Player[];
  drawings: Drawing[];
  activeDrawing: Drawing | null;
  tool: Tool;
  draggingPlayerId: string | null;
  onPointerDownBackground: (e: ReactPointerEvent<SVGSVGElement>) => void;
  onPointerDownToken: (
    e: ReactPointerEvent<SVGGElement>,
    playerId: string,
  ) => void;
  onEraseDrawing: (id: string) => void;
}

const COURT_FILL = "#d4a15a";
const LINE_COLOR = "#ffffff";
const LINE_WIDTH = 6;
const SERVICE_FILL = "#c08b3f";

export const Court = forwardRef<SVGSVGElement, CourtProps>(function Court(
  {
    placements,
    roster,
    drawings,
    activeDrawing,
    tool,
    draggingPlayerId,
    onPointerDownBackground,
    onPointerDownToken,
    onEraseDrawing,
  },
  ref,
) {
  const rosterById = new Map(roster.map((p) => [p.id, p]));

  return (
    <svg
      ref={ref}
      viewBox={VIEWBOX_ATTR}
      className="court-svg"
      preserveAspectRatio="xMidYMid meet"
      onPointerDown={onPointerDownBackground}
    >
      <rect
        x={COURT.left - 80}
        y={COURT.top - 80}
        width={COURT.right + 160}
        height={COURT.bottom + 160}
        fill={SERVICE_FILL}
      />
      <rect
        x={COURT.left}
        y={COURT.top}
        width={COURT.right}
        height={COURT.bottom}
        fill={COURT_FILL}
        stroke={LINE_COLOR}
        strokeWidth={LINE_WIDTH}
      />
      <line
        x1={COURT.left}
        x2={COURT.right}
        y1={COURT.topAttackLine}
        y2={COURT.topAttackLine}
        stroke={LINE_COLOR}
        strokeWidth={LINE_WIDTH}
      />
      <line
        x1={COURT.left}
        x2={COURT.right}
        y1={COURT.bottomAttackLine}
        y2={COURT.bottomAttackLine}
        stroke={LINE_COLOR}
        strokeWidth={LINE_WIDTH}
      />
      <line
        x1={COURT.left - 80}
        x2={COURT.right + 80}
        y1={COURT.net}
        y2={COURT.net}
        stroke="#1a1a1a"
        strokeWidth={10}
        strokeDasharray="14 10"
      />

      <text
        x={COURT.left + 20}
        y={COURT.top + 60}
        fontSize={44}
        fill="#ffffff"
        opacity={0.55}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        Opponents
      </text>
      <text
        x={COURT.left + 20}
        y={COURT.bottom - 20}
        fontSize={44}
        fill="#ffffff"
        opacity={0.55}
        fontFamily="system-ui, -apple-system, sans-serif"
      >
        Our Side
      </text>

      <DrawingLayer
        drawings={drawings}
        activeDrawing={activeDrawing}
        tool={tool}
        onEraseDrawing={onEraseDrawing}
      />

      <g>
        {placements.map((p) => {
          const player = rosterById.get(p.playerId);
          if (!player) return null;
          return (
            <PlayerToken
              key={p.playerId}
              variant="court"
              player={player}
              placement={p}
              dimmed={draggingPlayerId === p.playerId}
              onPointerDown={(e) => onPointerDownToken(e, p.playerId)}
            />
          );
        })}
      </g>
    </svg>
  );
});
