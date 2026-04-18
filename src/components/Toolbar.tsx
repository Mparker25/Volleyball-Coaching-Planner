import type { SetterPosition, Tool } from "../types";
import { DRAWING_COLORS } from "../lib/colors";
import { SETTER_POSITIONS } from "../lib/rotations";

interface ToolbarProps {
  tool: Tool;
  onChangeTool: (t: Tool) => void;
  selectedColor: string;
  onChangeColor: (c: string) => void;
  selectedThickness: number;
  onChangeThickness: (n: number) => void;
  canRotation: boolean;
  onApplyRotation: (pos: SetterPosition) => void;
  onUndo: () => void;
  canUndo: boolean;
  onClear: () => void;
  onExport: () => void;
  onOpenFormations: () => void;
  onSaveCurrent: () => void;
  currentFormationName: string;
}

const TOOLS: { tool: Tool; label: string; icon: string }[] = [
  { tool: "select", label: "Select / Drag", icon: "✥" },
  { tool: "draw-line", label: "Line", icon: "╱" },
  { tool: "draw-arrow", label: "Arrow", icon: "→" },
  { tool: "eraser", label: "Erase drawing", icon: "⌫" },
];

const THICKNESSES = [4, 8, 14];

export function Toolbar({
  tool,
  onChangeTool,
  selectedColor,
  onChangeColor,
  selectedThickness,
  onChangeThickness,
  canRotation,
  onApplyRotation,
  onUndo,
  canUndo,
  onClear,
  onExport,
  onOpenFormations,
  onSaveCurrent,
  currentFormationName,
}: ToolbarProps) {
  return (
    <div className="toolbar">
      <div className="toolbar__group">
        {TOOLS.map((t) => (
          <button
            key={t.tool}
            type="button"
            className={`tool-btn${tool === t.tool ? " tool-btn--active" : ""}`}
            onClick={() => onChangeTool(t.tool)}
            title={t.label}
          >
            <span className="tool-btn__icon">{t.icon}</span>
          </button>
        ))}
      </div>

      <div className="toolbar__group">
        {DRAWING_COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className={`swatch${selectedColor === c ? " swatch--active" : ""}`}
            style={{ background: c }}
            onClick={() => onChangeColor(c)}
            aria-label={`Draw color ${c}`}
          />
        ))}
      </div>

      <div className="toolbar__group">
        {THICKNESSES.map((n) => (
          <button
            key={n}
            type="button"
            className={`thickness-btn${selectedThickness === n ? " thickness-btn--active" : ""}`}
            onClick={() => onChangeThickness(n)}
          >
            <span
              className="thickness-btn__swatch"
              style={{ height: Math.max(2, n / 2) }}
            />
          </button>
        ))}
      </div>

      <div className="toolbar__group toolbar__rotations">
        <span className="toolbar__label">Setter in:</span>
        {SETTER_POSITIONS.map((pos) => (
          <button
            key={pos}
            type="button"
            className="rotation-btn"
            disabled={!canRotation}
            onClick={() => onApplyRotation(pos)}
            title={`Setter in position ${pos}`}
          >
            P{pos}
          </button>
        ))}
      </div>

      <div className="toolbar__group toolbar__group--right">
        <button
          type="button"
          className="tool-btn"
          onClick={onUndo}
          disabled={!canUndo}
          title="Undo"
        >
          ↶
        </button>
        <span className="toolbar__formation-name" title={currentFormationName}>
          {currentFormationName}
        </span>
        <button type="button" className="text-btn" onClick={onSaveCurrent}>
          Save
        </button>
        <button type="button" className="text-btn" onClick={onOpenFormations}>
          Load…
        </button>
        <button type="button" className="text-btn" onClick={onExport}>
          Export PNG
        </button>
        <button type="button" className="text-btn text-btn--danger" onClick={onClear}>
          Clear
        </button>
      </div>
    </div>
  );
}
