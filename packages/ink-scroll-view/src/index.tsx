import React, { type ReactNode } from "react";
import { Box } from "ink";
import { useScroll, type ScrollState } from "./use-scroll.js";

export { useScroll, type ScrollState };
export type { UseScrollOptions, UseScrollReturn } from "./use-scroll.js";

export interface ScrollViewProps {
  height: number;
  children: ReactNode[];
  onScroll?: (state: ScrollState) => void;
}

export function ScrollView({ height, children, onScroll }: ScrollViewProps): React.ReactElement {
  const items = React.Children.toArray(children);
  const { state, startIndex, endIndex } = useScroll({
    totalItems: items.length,
    visibleHeight: height,
  });

  React.useEffect(() => {
    onScroll?.(state);
  }, [state.offset, state.total]);

  const visibleItems = items.slice(startIndex, endIndex);

  return (
    <Box flexDirection="column" height={height}>
      {visibleItems}
    </Box>
  );
}
