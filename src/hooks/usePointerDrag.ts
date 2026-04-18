import { useEffect, useRef } from "react";

interface UsePointerDragArgs {
  active: boolean;
  onMove: (clientX: number, clientY: number) => void;
  onEnd: (clientX: number, clientY: number) => void;
}

// Attaches window-level pointermove / pointerup listeners while a drag is in
// flight. Works whether the pointer is captured on the origin element or not,
// and guarantees cleanup when the drag ends or the component unmounts.
export function usePointerDrag({ active, onMove, onEnd }: UsePointerDragArgs) {
  const moveRef = useRef(onMove);
  const endRef = useRef(onEnd);
  moveRef.current = onMove;
  endRef.current = onEnd;

  useEffect(() => {
    if (!active) return;
    const handleMove = (e: PointerEvent): void => {
      moveRef.current(e.clientX, e.clientY);
    };
    const handleUp = (e: PointerEvent): void => {
      endRef.current(e.clientX, e.clientY);
    };
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", handleUp);
    window.addEventListener("pointercancel", handleUp);
    return () => {
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", handleUp);
      window.removeEventListener("pointercancel", handleUp);
    };
  }, [active]);
}
