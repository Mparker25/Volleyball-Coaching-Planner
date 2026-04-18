export const PLAYER_COLORS = [
  "#d62828", // red
  "#f1c40f", // yellow
  "#8e44ad", // purple
  "#27ae60", // green
  "#1e3a8a", // navy
  "#e67e22", // orange
  "#16a085", // teal
  "#34495e", // slate
  "#e84393", // pink
  "#0984e3", // blue
  "#2c2c2c", // black
  "#ecf0f1", // white
] as const;

export const DRAWING_COLORS = [
  "#ffffff",
  "#ffeb3b",
  "#ff5252",
  "#2196f3",
  "#00e676",
  "#000000",
] as const;

export function nextPlayerColor(rosterLength: number): string {
  return PLAYER_COLORS[rosterLength % PLAYER_COLORS.length]!;
}

export function shortNameFrom(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return "?";
  const parts = trimmed.split(/\s+/);
  if (parts.length === 1) return parts[0]!.slice(0, 4);
  const first = parts[0]!;
  const last = parts[parts.length - 1]!;
  return (first[0]! + last[0]!).toUpperCase();
}
