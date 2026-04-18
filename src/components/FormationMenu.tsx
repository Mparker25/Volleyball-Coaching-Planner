import { useState } from "react";
import type { Formation } from "../types";

interface FormationMenuProps {
  formations: Formation[];
  currentId: string | null;
  onLoad: (id: string) => void;
  onRename: (id: string, name: string) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}

export function FormationMenu({
  formations,
  currentId,
  onLoad,
  onRename,
  onDelete,
  onClose,
}: FormationMenuProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftName, setDraftName] = useState("");

  const sorted = [...formations].sort((a, b) => b.updatedAt - a.updatedAt);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal__header">
          <h2>Saved Formations</h2>
          <button type="button" className="text-btn" onClick={onClose}>
            Close
          </button>
        </div>
        {sorted.length === 0 ? (
          <div className="modal__empty">
            No formations yet. Place players on the court and click “Save”.
          </div>
        ) : (
          <ul className="formation-list">
            {sorted.map((f) => {
              const isCurrent = f.id === currentId;
              const isEditing = editingId === f.id;
              return (
                <li
                  key={f.id}
                  className={`formation-row${isCurrent ? " formation-row--current" : ""}`}
                >
                  {isEditing ? (
                    <input
                      type="text"
                      className="formation-row__input"
                      autoFocus
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          const trimmed = draftName.trim();
                          if (trimmed) onRename(f.id, trimmed);
                          setEditingId(null);
                        } else if (e.key === "Escape") {
                          setEditingId(null);
                        }
                      }}
                      onBlur={() => setEditingId(null)}
                    />
                  ) : (
                    <button
                      type="button"
                      className="formation-row__name"
                      onClick={() => onLoad(f.id)}
                    >
                      {f.name}
                      {isCurrent ? " (current)" : ""}
                    </button>
                  )}
                  <div className="formation-row__meta">
                    {f.placements.length} players · {f.drawings.length} drawings
                  </div>
                  <div className="formation-row__actions">
                    <button
                      type="button"
                      className="text-btn"
                      onClick={() => {
                        setEditingId(f.id);
                        setDraftName(f.name);
                      }}
                    >
                      Rename
                    </button>
                    <button
                      type="button"
                      className="text-btn text-btn--danger"
                      onClick={() => onDelete(f.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
