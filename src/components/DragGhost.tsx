import { createPortal } from "react-dom";
import type { Player } from "../types";

interface DragGhostProps {
  player: Player;
  x: number;
  y: number;
  overCourt: boolean;
}

export function DragGhost({ player, x, y, overCourt }: DragGhostProps) {
  return createPortal(
    <div
      className="drag-ghost"
      style={{
        left: x,
        top: y,
        background: player.color,
        opacity: overCourt ? 1 : 0.7,
        boxShadow: overCourt
          ? "0 0 0 4px rgba(255,255,255,0.9), 0 6px 18px rgba(0,0,0,0.4)"
          : "0 4px 10px rgba(0,0,0,0.4)",
      }}
    >
      {player.short}
    </div>,
    document.body,
  );
}
