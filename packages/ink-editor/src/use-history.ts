import { useState, useCallback, useRef } from "react";

export interface UseInputHistoryReturn {
  entries: string[];
  push: (entry: string) => void;
  navigateUp: (currentInput: string) => string | null;
  navigateDown: () => string | null;
  reset: () => void;
}

export function useInputHistory(maxEntries = 100): UseInputHistoryReturn {
  const [entries, setEntries] = useState<string[]>([]);
  const indexRef = useRef(-1);
  const savedCurrentRef = useRef("");

  const push = useCallback(
    (entry: string) => {
      if (entry.trim() === "") return;
      setEntries((prev) => {
        const next = [...prev, entry];
        return next.length > maxEntries ? next.slice(-maxEntries) : next;
      });
      indexRef.current = -1;
      savedCurrentRef.current = "";
    },
    [maxEntries]
  );

  const navigateUp = useCallback(
    (currentInput: string): string | null => {
      if (entries.length === 0) return null;
      if (indexRef.current === -1) {
        savedCurrentRef.current = currentInput;
        indexRef.current = entries.length - 1;
      } else if (indexRef.current > 0) {
        indexRef.current--;
      }
      return entries[indexRef.current] ?? null;
    },
    [entries]
  );

  const navigateDown = useCallback((): string | null => {
    if (indexRef.current === -1) return null;
    if (indexRef.current < entries.length - 1) {
      indexRef.current++;
      return entries[indexRef.current] ?? null;
    }
    indexRef.current = -1;
    return savedCurrentRef.current;
  }, [entries]);

  const reset = useCallback(() => {
    indexRef.current = -1;
    savedCurrentRef.current = "";
  }, []);

  return { entries, push, navigateUp, navigateDown, reset };
}
