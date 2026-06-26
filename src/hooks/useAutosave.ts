import { useEffect, useRef, useState } from "react";
import { AUTOSAVE_DEBOUNCE_MS } from "@/constants/compliance";

export type AutosaveState = "idle" | "saving" | "saved" | "error";

/**
 * Devuelve un disparador `schedule(payload)` que ejecuta `save` con debounce.
 * Indica el estado para mostrar feedback visual.
 */
export function useAutosave<T>(save: (payload: T) => Promise<unknown>, delay = AUTOSAVE_DEBOUNCE_MS) {
  const [state, setState] = useState<AutosaveState>("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pending = useRef<T | null>(null);
  const inflight = useRef(false);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  async function flush() {
    if (inflight.current || pending.current === null) return;
    const payload = pending.current;
    pending.current = null;
    inflight.current = true;
    setState("saving");
    try {
      await save(payload);
      setState("saved");
      setTimeout(() => setState((s) => (s === "saved" ? "idle" : s)), 1500);
    } catch (err) {
      console.error("autosave error", err);
      setState("error");
    } finally {
      inflight.current = false;
      if (pending.current !== null) void flush();
    }
  }

  function schedule(payload: T) {
    pending.current = payload;
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => void flush(), delay);
  }

  return { state, schedule };
}
