import type { PersistentState } from "../types";

const KEY = "coach-board:v1";

interface Envelope {
  version: 1;
  state: PersistentState;
}

export function load(): PersistentState | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Envelope;
    if (parsed.version !== 1) return null;
    return parsed.state;
  } catch {
    return null;
  }
}

export function save(state: PersistentState): void {
  try {
    const envelope: Envelope = { version: 1, state };
    localStorage.setItem(KEY, JSON.stringify(envelope));
  } catch {
    // Quota or serialization failure — silently drop; persistence is best-effort.
  }
}

export function makeDebouncedSaver(
  ms: number,
): (state: PersistentState) => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: PersistentState | null = null;
  const flush = (): void => {
    if (pending) save(pending);
    pending = null;
    timer = null;
  };
  return (state: PersistentState): void => {
    pending = state;
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, ms);
  };
}
