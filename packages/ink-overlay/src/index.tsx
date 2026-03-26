import React, { type ReactNode } from "react";
import { Box, Text, useInput } from "ink";
import { useOverlayStack } from "./use-overlay-stack.js";

export { useOverlayStack };
export type { UseOverlayStackReturn } from "./use-overlay-stack.js";

export interface OverlayProps {
  visible: boolean;
  title: string;
  width: number;
  onClose: () => void;
  borderColor?: string;
  children: ReactNode;
}

export function Overlay({
  visible,
  title,
  width,
  onClose,
  borderColor = "#ffd597",
  children,
}: OverlayProps): React.ReactElement | null {
  useInput(
    (_input, key) => {
      if (key.escape) onClose();
    },
    { isActive: visible }
  );

  if (!visible) return null;

  const innerWidth = Math.max(0, width - 2);
  const topBorder = `\u250C${"\u2500".repeat(innerWidth)}\u2510`;
  const bottomBorder = `\u2514${"\u2500".repeat(innerWidth)}\u2518`;

  return (
    <Box flexDirection="column" width={width}>
      <Text color={borderColor}>{topBorder}</Text>
      <Box flexDirection="row">
        <Text color={borderColor}>{"\u2502"}</Text>
        <Box flexDirection="column" width={innerWidth} paddingX={1}>
          <Text color={borderColor} bold>{">"} {title}</Text>
          <Text> </Text>
          {children}
        </Box>
        <Text color={borderColor}>{"\u2502"}</Text>
      </Box>
      <Text color={borderColor}>{bottomBorder}</Text>
    </Box>
  );
}
