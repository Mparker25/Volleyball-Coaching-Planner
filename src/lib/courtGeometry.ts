// 1 SVG unit = 1 cm. Standard FIVB court: 18m x 9m (1800 x 900 cm).
// Free-zone margin 50 units on every side gives room for service zones / labels.

export const COURT = {
  left: 0,
  right: 900,
  top: 0,
  bottom: 1800,
  net: 900,
  topAttackLine: 600,
  bottomAttackLine: 1200,
} as const;

export const VIEWBOX = {
  x: -80,
  y: -80,
  width: 1060,
  height: 1960,
} as const;

export const VIEWBOX_ATTR = `${VIEWBOX.x} ${VIEWBOX.y} ${VIEWBOX.width} ${VIEWBOX.height}`;

export interface Pct {
  x: number;
  y: number;
}

export const pctToCourt = (p: Pct): { x: number; y: number } => ({
  x: (p.x / 100) * COURT.right,
  y: (p.y / 100) * COURT.bottom,
});

export const courtToPct = (c: { x: number; y: number }): Pct => ({
  x: (c.x / COURT.right) * 100,
  y: (c.y / COURT.bottom) * 100,
});

export function screenToCourtPct(
  clientX: number,
  clientY: number,
  svg: SVGSVGElement,
): Pct {
  const pt = svg.createSVGPoint();
  pt.x = clientX;
  pt.y = clientY;
  const ctm = svg.getScreenCTM();
  if (!ctm) return { x: 50, y: 50 };
  const local = pt.matrixTransform(ctm.inverse());
  return {
    x: (local.x / COURT.right) * 100,
    y: (local.y / COURT.bottom) * 100,
  };
}

export function isOverCourt(
  clientX: number,
  clientY: number,
  svg: SVGSVGElement | null,
): boolean {
  if (!svg) return false;
  const r = svg.getBoundingClientRect();
  return (
    clientX >= r.left &&
    clientX <= r.right &&
    clientY >= r.top &&
    clientY <= r.bottom
  );
}

export function clampPct(p: Pct): Pct {
  return {
    x: Math.max(2, Math.min(98, p.x)),
    y: Math.max(2, Math.min(98, p.y)),
  };
}
