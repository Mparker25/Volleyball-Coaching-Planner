import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type {
  AppState,
  Drawing,
  DragState,
  Formation,
  PersistentState,
  Placement,
  Player,
  SetterPosition,
  Tool,
} from "./types";
import { Court } from "./components/Court";
import { RosterPanel } from "./components/RosterPanel";
import { Toolbar } from "./components/Toolbar";
import { FormationMenu } from "./components/FormationMenu";
import { DragGhost } from "./components/DragGhost";
import {
  clampPct,
  isOverCourt,
  screenToCourtPct,
} from "./lib/courtGeometry";
import { nextPlayerColor, shortNameFrom } from "./lib/colors";
import { load, makeDebouncedSaver, save } from "./lib/storage";
import { uid } from "./lib/ids";
import { rotationPreset } from "./lib/rotations";
import { exportCourtPng } from "./lib/exportPng";
import { usePointerDrag } from "./hooks/usePointerDrag";

interface Snapshot {
  roster: Player[];
  formations: Formation[];
  currentFormationId: string | null;
}

function defaultPersistent(): PersistentState {
  const id = uid();
  return {
    roster: [],
    formations: [
      {
        id,
        name: "Formation 1",
        placements: [],
        drawings: [],
        updatedAt: Date.now(),
      },
    ],
    currentFormationId: id,
  };
}

function ensureCurrent(state: PersistentState): PersistentState {
  if (state.currentFormationId && state.formations.some((f) => f.id === state.currentFormationId)) {
    return state;
  }
  if (state.formations.length > 0) {
    return { ...state, currentFormationId: state.formations[0]!.id };
  }
  return defaultPersistent();
}

export default function App() {
  const initial = useMemo<PersistentState>(
    () => ensureCurrent(load() ?? defaultPersistent()),
    [],
  );

  const [roster, setRoster] = useState<Player[]>(initial.roster);
  const [formations, setFormations] = useState<Formation[]>(initial.formations);
  const [currentFormationId, setCurrentFormationId] = useState<string | null>(
    initial.currentFormationId,
  );
  const [tool, setTool] = useState<Tool>("select");
  const [selectedColor, setSelectedColor] = useState<string>("#ffffff");
  const [selectedThickness, setSelectedThickness] = useState<number>(8);
  const [dragState, setDragState] = useState<DragState>(null);
  const [activeDrawing, setActiveDrawing] = useState<Drawing | null>(null);
  const [undoStack, setUndoStack] = useState<Snapshot[]>([]);
  const [showFormationMenu, setShowFormationMenu] = useState(false);

  const svgRef = useRef<SVGSVGElement>(null);
  const saverRef = useRef(makeDebouncedSaver(250));

  const currentFormation = useMemo(
    () => formations.find((f) => f.id === currentFormationId) ?? null,
    [formations, currentFormationId],
  );
  const placements: Placement[] = currentFormation?.placements ?? [];
  const drawings: Drawing[] = currentFormation?.drawings ?? [];
  const placedIds = useMemo(
    () => new Set(placements.map((p) => p.playerId)),
    [placements],
  );
  const draggingPlayer = useMemo<Player | null>(() => {
    if (!dragState || dragState.mode !== "from-tray") return null;
    return roster.find((p) => p.id === dragState.playerId) ?? null;
  }, [dragState, roster]);

  // Persistence: debounced write on every change to persistent slices.
  useEffect(() => {
    saverRef.current({ roster, formations, currentFormationId });
  }, [roster, formations, currentFormationId]);

  // Flush synchronously on tab close so nothing is lost.
  useEffect(() => {
    const handler = (): void => {
      save({ roster, formations, currentFormationId });
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [roster, formations, currentFormationId]);

  const snapshot = useCallback(
    (): Snapshot => ({ roster, formations, currentFormationId }),
    [roster, formations, currentFormationId],
  );

  const pushUndo = useCallback(() => {
    const snap = snapshot();
    setUndoStack((prev) => {
      const next = prev.concat(snap);
      return next.length > 50 ? next.slice(next.length - 50) : next;
    });
  }, [snapshot]);

  const handleUndo = useCallback(() => {
    if (undoStack.length === 0) return;
    const last = undoStack[undoStack.length - 1]!;
    setRoster(last.roster);
    setFormations(last.formations);
    setCurrentFormationId(last.currentFormationId);
    setUndoStack((prev) => prev.slice(0, -1));
  }, [undoStack]);

  const updateCurrentFormation = useCallback(
    (fn: (f: Formation) => Formation) => {
      setFormations((prev) =>
        prev.map((f) =>
          f.id === currentFormationId
            ? { ...fn(f), updatedAt: Date.now() }
            : f,
        ),
      );
    },
    [currentFormationId],
  );

  // ─── Roster mutations ─────────────────────────────────────────────────────
  const handleAddPlayer = useCallback(
    (name: string) => {
      pushUndo();
      setRoster((prev) => [
        ...prev,
        {
          id: uid(),
          name,
          short: shortNameFrom(name),
          color: nextPlayerColor(prev.length),
        },
      ]);
    },
    [pushUndo],
  );

  const handleRemovePlayer = useCallback(
    (id: string) => {
      pushUndo();
      setRoster((prev) => prev.filter((p) => p.id !== id));
      setFormations((prev) =>
        prev.map((f) => ({
          ...f,
          placements: f.placements.filter((pl) => pl.playerId !== id),
          updatedAt: Date.now(),
        })),
      );
    },
    [pushUndo],
  );

  // ─── Rotation preset ─────────────────────────────────────────────────────
  const handleApplyRotation = useCallback(
    (pos: SetterPosition) => {
      if (roster.length < 6) return;
      pushUndo();
      const next = rotationPreset(roster, pos);
      updateCurrentFormation((f) => ({ ...f, placements: next }));
    },
    [roster, pushUndo, updateCurrentFormation],
  );

  // ─── Drag handlers ───────────────────────────────────────────────────────
  const handleStartTrayDrag = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, playerId: string) => {
      e.preventDefault();
      e.currentTarget.setPointerCapture(e.pointerId);
      setDragState({
        mode: "from-tray",
        playerId,
        ghostX: e.clientX,
        ghostY: e.clientY,
        overCourt: isOverCourt(e.clientX, e.clientY, svgRef.current),
      });
    },
    [],
  );

  const handleCourtTokenDown = useCallback(
    (e: ReactPointerEvent<SVGGElement>, playerId: string) => {
      if (tool !== "select") return;
      e.stopPropagation();
      pushUndo();
      setDragState({ mode: "move-placement", playerId });
    },
    [tool, pushUndo],
  );

  const handleCourtBackgroundDown = useCallback(
    (e: ReactPointerEvent<SVGSVGElement>) => {
      if (tool !== "draw-line" && tool !== "draw-arrow") return;
      const svg = svgRef.current;
      if (!svg) return;
      const pct = screenToCourtPct(e.clientX, e.clientY, svg);
      const drawing: Drawing = {
        id: uid(),
        kind: tool === "draw-arrow" ? "arrow" : "line",
        points: [pct, pct],
        curvature: 0,
        color: selectedColor,
        thickness: selectedThickness,
      };
      setActiveDrawing(drawing);
      setDragState({ mode: "drawing", drawingId: drawing.id });
    },
    [tool, selectedColor, selectedThickness],
  );

  const handleEraseDrawing = useCallback(
    (id: string) => {
      pushUndo();
      updateCurrentFormation((f) => ({
        ...f,
        drawings: f.drawings.filter((d) => d.id !== id),
      }));
    },
    [pushUndo, updateCurrentFormation],
  );

  const onDragMove = useCallback(
    (cx: number, cy: number) => {
      if (!dragState) return;
      if (dragState.mode === "from-tray") {
        const over = isOverCourt(cx, cy, svgRef.current);
        setDragState((s) =>
          s && s.mode === "from-tray"
            ? { ...s, ghostX: cx, ghostY: cy, overCourt: over }
            : s,
        );
      } else if (dragState.mode === "move-placement") {
        const svg = svgRef.current;
        if (!svg) return;
        const pct = clampPct(screenToCourtPct(cx, cy, svg));
        updateCurrentFormation((f) => ({
          ...f,
          placements: f.placements.map((p) =>
            p.playerId === dragState.playerId ? { ...p, x: pct.x, y: pct.y } : p,
          ),
        }));
      } else if (dragState.mode === "drawing") {
        const svg = svgRef.current;
        if (!svg) return;
        const pct = screenToCourtPct(cx, cy, svg);
        setActiveDrawing((d) => (d ? { ...d, points: [d.points[0], pct] } : d));
      }
    },
    [dragState, updateCurrentFormation],
  );

  const onDragEnd = useCallback(
    (cx: number, cy: number) => {
      if (!dragState) return;

      if (dragState.mode === "from-tray") {
        const svg = svgRef.current;
        if (svg && isOverCourt(cx, cy, svg)) {
          const pct = clampPct(screenToCourtPct(cx, cy, svg));
          pushUndo();
          const playerId = dragState.playerId;
          updateCurrentFormation((f) => ({
            ...f,
            placements: [
              ...f.placements.filter((p) => p.playerId !== playerId),
              { playerId, x: pct.x, y: pct.y },
            ],
          }));
        }
      } else if (dragState.mode === "move-placement") {
        const svg = svgRef.current;
        if (svg && !isOverCourt(cx, cy, svg)) {
          const playerId = dragState.playerId;
          updateCurrentFormation((f) => ({
            ...f,
            placements: f.placements.filter((p) => p.playerId !== playerId),
          }));
        }
      } else if (dragState.mode === "drawing") {
        if (activeDrawing) {
          const [a, b] = activeDrawing.points;
          const dist = Math.hypot(b.x - a.x, b.y - a.y);
          if (dist > 1.5) {
            pushUndo();
            const committed = activeDrawing;
            updateCurrentFormation((f) => ({
              ...f,
              drawings: [...f.drawings, committed],
            }));
          }
        }
        setActiveDrawing(null);
      }

      setDragState(null);
    },
    [dragState, activeDrawing, pushUndo, updateCurrentFormation],
  );

  usePointerDrag({
    active: dragState !== null,
    onMove: onDragMove,
    onEnd: onDragEnd,
  });

  // ─── Tool / color / clear / undo / export ───────────────────────────────
  const handleChangeTool = useCallback((t: Tool) => {
    setTool(t);
  }, []);

  const handleClear = useCallback(() => {
    if (!currentFormation) return;
    const hasContent =
      currentFormation.placements.length > 0 ||
      currentFormation.drawings.length > 0;
    if (!hasContent) return;
    if (!window.confirm("Clear all players and drawings from this formation?")) {
      return;
    }
    pushUndo();
    updateCurrentFormation((f) => ({ ...f, placements: [], drawings: [] }));
  }, [currentFormation, pushUndo, updateCurrentFormation]);

  const handleExport = useCallback(() => {
    const svg = svgRef.current;
    if (!svg) return;
    void exportCourtPng(svg);
  }, []);

  // ─── Formation save / load / rename / delete ────────────────────────────
  const handleSaveCurrent = useCallback(() => {
    if (!currentFormation) return;
    const defaultName = `Formation ${formations.length + 1}`;
    const name = window.prompt(
      "Save current formation as:",
      currentFormation.name === "Formation 1" ? defaultName : `${currentFormation.name} (copy)`,
    );
    if (!name) return;
    const trimmed = name.trim();
    if (!trimmed) return;
    pushUndo();
    const newId = uid();
    const copy: Formation = {
      id: newId,
      name: trimmed,
      placements: currentFormation.placements.map((p) => ({ ...p })),
      drawings: currentFormation.drawings.map((d) => ({
        ...d,
        points: [{ ...d.points[0] }, { ...d.points[1] }],
      })),
      updatedAt: Date.now(),
    };
    setFormations((prev) => [...prev, copy]);
    setCurrentFormationId(newId);
  }, [currentFormation, formations.length, pushUndo]);

  const handleLoadFormation = useCallback(
    (id: string) => {
      pushUndo();
      setCurrentFormationId(id);
      setShowFormationMenu(false);
    },
    [pushUndo],
  );

  const handleRenameFormation = useCallback(
    (id: string, name: string) => {
      pushUndo();
      setFormations((prev) =>
        prev.map((f) =>
          f.id === id ? { ...f, name, updatedAt: Date.now() } : f,
        ),
      );
    },
    [pushUndo],
  );

  const handleDeleteFormation = useCallback(
    (id: string) => {
      if (!window.confirm("Delete this formation?")) return;
      pushUndo();
      setFormations((prev) => {
        const next = prev.filter((f) => f.id !== id);
        if (next.length === 0) {
          const fresh = defaultPersistent().formations[0]!;
          setCurrentFormationId(fresh.id);
          return [fresh];
        }
        return next;
      });
      setCurrentFormationId((prev) => {
        if (prev !== id) return prev;
        const remaining = formations.filter((f) => f.id !== id);
        return remaining.length > 0 ? remaining[0]!.id : null;
      });
    },
    [pushUndo, formations],
  );

  const appState: AppState = {
    roster,
    formations,
    currentFormationId,
    tool,
    selectedColor,
    selectedThickness,
  };

  return (
    <div className="app">
      <Toolbar
        tool={appState.tool}
        onChangeTool={handleChangeTool}
        selectedColor={appState.selectedColor}
        onChangeColor={setSelectedColor}
        selectedThickness={appState.selectedThickness}
        onChangeThickness={setSelectedThickness}
        canRotation={roster.length >= 6}
        onApplyRotation={handleApplyRotation}
        onUndo={handleUndo}
        canUndo={undoStack.length > 0}
        onClear={handleClear}
        onExport={handleExport}
        onOpenFormations={() => setShowFormationMenu(true)}
        onSaveCurrent={handleSaveCurrent}
        currentFormationName={currentFormation?.name ?? "—"}
      />

      <div className="app__stage">
        <Court
          ref={svgRef}
          placements={placements}
          roster={roster}
          drawings={drawings}
          activeDrawing={activeDrawing}
          tool={tool}
          draggingPlayerId={
            dragState?.mode === "move-placement" ? dragState.playerId : null
          }
          onPointerDownBackground={handleCourtBackgroundDown}
          onPointerDownToken={handleCourtTokenDown}
          onEraseDrawing={handleEraseDrawing}
        />
      </div>

      <RosterPanel
        roster={roster}
        placedIds={placedIds}
        onAddPlayer={handleAddPlayer}
        onRemovePlayer={handleRemovePlayer}
        onStartTrayDrag={handleStartTrayDrag}
      />

      {draggingPlayer && dragState?.mode === "from-tray" ? (
        <DragGhost
          player={draggingPlayer}
          x={dragState.ghostX}
          y={dragState.ghostY}
          overCourt={dragState.overCourt}
        />
      ) : null}

      {showFormationMenu ? (
        <FormationMenu
          formations={formations}
          currentId={currentFormationId}
          onLoad={handleLoadFormation}
          onRename={handleRenameFormation}
          onDelete={handleDeleteFormation}
          onClose={() => setShowFormationMenu(false)}
        />
      ) : null}
    </div>
  );
}
