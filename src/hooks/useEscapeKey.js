import { useEffect, useRef } from "react";

/**
 * Registers an Escape key listener when `enabled` is true.
 */
export function useEscapeKey(enabled, handler) {
  const handlerRef = useRef(handler);
  handlerRef.current = handler;

  useEffect(() => {
    if (!enabled) return;
    const onKeyDown = (event) => {
      if (event.key === "Escape") {
        handlerRef.current?.(event);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enabled]);
}
