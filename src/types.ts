export interface Player {
  id: string;
  name: string;
  short: string;
  color: string;
  jersey?: string;
}

export interface Placement {
  playerId: string;
  x: number;
  y: number;
}

export type DrawingKind = "line" | "arrow";

export interface Drawing {
  id: string;
  kind: DrawingKind;
  points: [{ x: number; y: number }, { x: number; y: number }];
  curvature: number;
  color: string;
  thickness: number;
}

export interface Formation {
  id: string;
  name: string;
  placements: Placement[];
  drawings: Drawing[];
  updatedAt: number;
}

export type Tool = "select" | "draw-line" | "draw-arrow" | "eraser";

export type SetterPosition = 1 | 2 | 3 | 4 | 5 | 6;

export interface PersistentState {
  roster: Player[];
  formations: Formation[];
  currentFormationId: string | null;
}

export interface AppState extends PersistentState {
  tool: Tool;
  selectedColor: string;
  selectedThickness: number;
}

export interface TrayDragState {
  mode: "from-tray";
  playerId: string;
  ghostX: number;
  ghostY: number;
  overCourt: boolean;
}

export interface CourtDragState {
  mode: "move-placement";
  playerId: string;
}

export interface DrawDragState {
  mode: "drawing";
  drawingId: string;
}

export type DragState = TrayDragState | CourtDragState | DrawDragState | null;
