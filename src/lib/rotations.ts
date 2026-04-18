import type { Placement, Player, SetterPosition } from "../types";

// FIVB position numbering on the coach's (bottom) half:
// 1 = right back, 2 = right front, 3 = middle front,
// 4 = left front, 5 = left back, 6 = middle back.
// x: 0 = left sideline, 100 = right sideline.
// y: 50 = net, 100 = coach-side endline.
export const BASE_POSITIONS: Record<SetterPosition, { x: number; y: number }> =
  {
    1: { x: 78, y: 88 },
    2: { x: 78, y: 60 },
    3: { x: 50, y: 60 },
    4: { x: 22, y: 60 },
    5: { x: 22, y: 88 },
    6: { x: 50, y: 88 },
  };

export const POSITION_LABELS: Record<SetterPosition, string> = {
  1: "Right Back",
  2: "Right Front",
  3: "Middle Front",
  4: "Left Front",
  5: "Left Back",
  6: "Middle Back",
};

export const SETTER_POSITIONS: SetterPosition[] = [1, 2, 3, 4, 5, 6];

// Apply a rotation preset: places the first 6 roster players into the six
// court slots. `setterPosition` determines how many times the roster has
// rotated from the starting order (so coaches think in "setter in P1/P2/…").
export function rotationPreset(
  roster: Player[],
  setterPosition: SetterPosition,
): Placement[] {
  if (roster.length < 6) return [];
  const rotationSteps = (setterPosition - 1 + 6) % 6;
  return (Object.keys(BASE_POSITIONS) as unknown as SetterPosition[])
    .map(Number)
    .map((pos) => {
      const slot = pos as SetterPosition;
      const playerIndex = (slot - 1 + rotationSteps) % 6;
      const base = BASE_POSITIONS[slot];
      return { playerId: roster[playerIndex]!.id, x: base.x, y: base.y };
    });
}
