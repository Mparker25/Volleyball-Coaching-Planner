import { useState, type PointerEvent as ReactPointerEvent } from "react";
import type { Player } from "../types";
import { PlayerToken } from "./PlayerToken";

interface RosterPanelProps {
  roster: Player[];
  placedIds: Set<string>;
  onAddPlayer: (name: string) => void;
  onRemovePlayer: (id: string) => void;
  onStartTrayDrag: (
    e: ReactPointerEvent<HTMLDivElement>,
    playerId: string,
  ) => void;
}

export function RosterPanel({
  roster,
  placedIds,
  onAddPlayer,
  onRemovePlayer,
  onStartTrayDrag,
}: RosterPanelProps) {
  const [name, setName] = useState("");

  const handleAdd = (): void => {
    const trimmed = name.trim();
    if (!trimmed) return;
    onAddPlayer(trimmed);
    setName("");
  };

  return (
    <div className="roster-panel">
      <div className="roster-panel__input-row">
        <input
          type="text"
          className="roster-panel__input"
          value={name}
          placeholder="Add player name…"
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleAdd();
          }}
        />
        <button
          type="button"
          className="roster-panel__add-btn"
          onClick={handleAdd}
          disabled={!name.trim()}
        >
          Add
        </button>
      </div>
      <div className="roster-panel__tray">
        {roster.length === 0 ? (
          <div className="roster-panel__empty">
            Add players, then drag them onto the court.
          </div>
        ) : (
          roster.map((player) => (
            <PlayerToken
              key={player.id}
              variant="tray"
              player={player}
              placed={placedIds.has(player.id)}
              onPointerDown={(e) => onStartTrayDrag(e, player.id)}
              onRemove={() => onRemovePlayer(player.id)}
            />
          ))
        )}
      </div>
    </div>
  );
}
