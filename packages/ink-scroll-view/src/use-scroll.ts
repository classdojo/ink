import { useState, useCallback, useEffect } from "react";

export interface ScrollState {
  offset: number;
  total: number;
  visible: number;
  above: number;
  below: number;
  isAtEnd: boolean;
}

export interface UseScrollOptions {
  totalItems: number;
  visibleHeight: number;
  autoScrollToEnd?: boolean;
}

export interface UseScrollReturn {
  state: ScrollState;
  scrollBy: (delta: number) => void;
  scrollToEnd: () => void;
  scrollToStart: () => void;
  startIndex: number;
  endIndex: number;
}

export function useScroll(options: UseScrollOptions): UseScrollReturn {
  const { totalItems, visibleHeight, autoScrollToEnd = true } = options;
  const [offset, setOffset] = useState(0);

  const maxOffset = Math.max(0, totalItems - visibleHeight);

  useEffect(() => {
    if (autoScrollToEnd && offset === 0) {
      // Already at end, stay there
    }
  }, [totalItems, autoScrollToEnd, offset]);

  const scrollBy = useCallback(
    (delta: number) => {
      setOffset((prev) => Math.max(0, Math.min(prev + delta, maxOffset)));
    },
    [maxOffset]
  );

  const scrollToEnd = useCallback(() => setOffset(0), []);
  const scrollToStart = useCallback(() => setOffset(maxOffset), [maxOffset]);

  const clampedOffset = Math.min(offset, maxOffset);
  const endIndex = totalItems - clampedOffset;
  const startIndex = Math.max(0, endIndex - visibleHeight);

  return {
    state: {
      offset: clampedOffset,
      total: totalItems,
      visible: Math.min(visibleHeight, totalItems),
      above: startIndex,
      below: clampedOffset,
      isAtEnd: clampedOffset === 0,
    },
    scrollBy,
    scrollToEnd,
    scrollToStart,
    startIndex,
    endIndex,
  };
}
