import { useState, useCallback } from "react";

export interface UseOverlayStackReturn {
  active: string | null;
  push: (id: string) => void;
  pop: () => string | null;
  hasOverlay: boolean;
  stack: string[];
}

export function useOverlayStack(): UseOverlayStackReturn {
  const [stack, setStack] = useState<string[]>([]);

  const push = useCallback((id: string) => {
    setStack((prev) => [...prev, id]);
  }, []);

  const pop = useCallback((): string | null => {
    let popped: string | null = null;
    setStack((prev) => {
      if (prev.length === 0) return prev;
      popped = prev[prev.length - 1]!;
      return prev.slice(0, -1);
    });
    return popped;
  }, []);

  return {
    active: stack.length > 0 ? stack[stack.length - 1]! : null,
    push,
    pop,
    hasOverlay: stack.length > 0,
    stack,
  };
}
