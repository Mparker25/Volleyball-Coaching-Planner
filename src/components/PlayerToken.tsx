import type { PointerEvent as ReactPointerEvent } from "react";
import type { Placement, Player } from "../types";
import { pctToCourt } from "../lib/courtGeometry";

interface CourtTokenProps {
  variant: "court";
  player: Player;
  placement: Placement;
  dimmed: boolean;
  onPointerDown: (e: ReactPointerEvent<SVGGElement>) => void;
}

interface TrayTokenProps {
  variant: "tray";
  player: Player;
  placed: boolean;
  onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => void;
  onRemove: () => void;
}

type PlayerTokenProps = CourtTokenProps | TrayTokenProps;

const COURT_RADIUS = 55;
const COURT_STROKE = "#ffffff";

function textColorFor(bg: string): string {
  const hex = bg.replace("#", "");
  if (hex.length < 6) return "#ffffff";
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return lum > 0.6 ? "#1a1a1a" : "#ffffff";
}

export function PlayerToken(props: PlayerTokenProps) {
  if (props.variant === "court") {
    const { player, placement, dimmed, onPointerDown } = props;
    const { x, y } = pctToCourt(placement);
    const textColor = textColorFor(player.color);
    return (
      <g
        transform={`translate(${x} ${y})`}
        onPointerDown={onPointerDown}
        style={{
          cursor: "grab",
          opacity: dimmed ? 0.4 : 1,
          touchAction: "none",
        }}
      >
        <circle
          r={COURT_RADIUS}
          fill={player.color}
          stroke={COURT_STROKE}
          strokeWidth={6}
        />
        <text
          textAnchor="middle"
          dominantBaseline="central"
          fontFamily="system-ui, -apple-system, sans-serif"
          fontWeight={700}
          fontSize={44}
          fill={textColor}
          style={{ userSelect: "none" }}
        >
          {player.short}
        </text>
        <text
          textAnchor="middle"
          dominantBaseline="hanging"
          y={COURT_RADIUS + 10}
          fontFamily="system-ui, -apple-system, sans-serif"
          fontSize={32}
          fill="#ffffff"
          stroke="#000000"
          strokeWidth={1}
          paintOrder="stroke"
          style={{ userSelect: "none" }}
        >
          {player.name}
        </text>
      </g>
    );
  }

  const { player, placed, onPointerDown, onRemove } = props;
  const textColor = textColorFor(player.color);
  return (
    <div
      className={`tray-token${placed ? " tray-token--placed" : ""}`}
      onPointerDown={onPointerDown}
      title={player.name}
    >
      <div
        className="tray-token__circle"
        style={{ background: player.color, color: textColor }}
      >
        {player.short}
      </div>
      <div className="tray-token__name">{player.name}</div>
      <button
        type="button"
        className="tray-token__remove"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={onRemove}
        aria-label={`Remove ${player.name}`}
      >
        ×
      </button>
    </div>
  );
}
