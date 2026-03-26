import React, { useState, useCallback, useEffect } from "react";
import { Box, Text, useInput } from "ink";
import { useInputHistory } from "./use-history.js";
import type { AutocompleteProvider, Suggestion } from "./autocomplete.js";

export { useInputHistory };
export type { AutocompleteProvider, Suggestion };
export type { UseInputHistoryReturn } from "./use-history.js";

export interface MultiLineEditorProps {
  prompt?: string;
  promptColor?: string;
  onSubmit: (text: string) => void;
  isActive?: boolean;
  autocompleteProviders?: AutocompleteProvider[];
  placeholder?: string;
  placeholderColor?: string;
}

export function MultiLineEditor({
  prompt = "",
  promptColor = "#ffb000",
  onSubmit,
  isActive = true,
  autocompleteProviders = [],
  placeholder = "",
  placeholderColor = "#524533",
}: MultiLineEditorProps): React.ReactElement {
  const [text, setText] = useState("");
  const [cursorPos, setCursorPos] = useState(0);
  const history = useInputHistory();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [selectedSuggestion, setSelectedSuggestion] = useState(0);
  const [showCursor, setShowCursor] = useState(true);

  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => setShowCursor((v) => !v), 500);
    return () => clearInterval(interval);
  }, [isActive]);

  const submit = useCallback(() => {
    if (text.trim() === "") return;
    history.push(text);
    onSubmit(text);
    setText("");
    setCursorPos(0);
    setSuggestions([]);
  }, [text, onSubmit, history]);

  useInput(
    (input, key) => {
      if (!isActive) return;

      if (key.tab && suggestions.length > 0) {
        const selected = suggestions[selectedSuggestion];
        if (selected) {
          setText(selected.value);
          setCursorPos(selected.value.length);
          setSuggestions([]);
        }
        return;
      }

      if (key.return) {
        if (suggestions.length > 0) {
          const selected = suggestions[selectedSuggestion];
          if (selected) {
            setText(selected.value + " ");
            setCursorPos(selected.value.length + 1);
            setSuggestions([]);
          }
        } else {
          submit();
        }
        return;
      }

      if (key.upArrow) {
        if (suggestions.length > 0) {
          setSelectedSuggestion((prev) => Math.max(0, prev - 1));
        } else {
          const prev = history.navigateUp(text);
          if (prev !== null) { setText(prev); setCursorPos(prev.length); }
        }
        return;
      }

      if (key.downArrow) {
        if (suggestions.length > 0) {
          setSelectedSuggestion((prev) => Math.min(suggestions.length - 1, prev + 1));
        } else {
          const next = history.navigateDown();
          if (next !== null) { setText(next); setCursorPos(next.length); }
        }
        return;
      }

      if (key.leftArrow) { setCursorPos((prev) => Math.max(0, prev - 1)); return; }
      if (key.rightArrow) { setCursorPos((prev) => Math.min(text.length, prev + 1)); return; }

      if (key.backspace || key.delete) {
        if (cursorPos > 0) {
          setText((prev) => prev.slice(0, cursorPos - 1) + prev.slice(cursorPos));
          setCursorPos((prev) => prev - 1);
        }
        return;
      }

      // Emacs bindings
      if (input === "a" && key.ctrl) { setCursorPos(0); return; }
      if (input === "e" && key.ctrl) { setCursorPos(text.length); return; }
      if (input === "k" && key.ctrl) { setText((prev) => prev.slice(0, cursorPos)); return; }
      if (input === "u" && key.ctrl) { setText((prev) => prev.slice(cursorPos)); setCursorPos(0); return; }

      if (input && !key.ctrl && !key.meta) {
        const newText = text.slice(0, cursorPos) + input + text.slice(cursorPos);
        setText(newText);
        setCursorPos((prev) => prev + input.length);

        for (const provider of autocompleteProviders) {
          if (provider.match(newText)) {
            const results = provider.suggest(newText);
            if (results instanceof Promise) {
              results.then((r) => { setSuggestions(r.slice(0, 5)); setSelectedSuggestion(0); });
            } else {
              setSuggestions(results.slice(0, 5));
              setSelectedSuggestion(0);
            }
            return;
          }
        }
        setSuggestions([]);
      }
    },
    { isActive }
  );

  const beforeCursor = text.slice(0, cursorPos);
  const cursorChar = showCursor ? "\u2588" : (text[cursorPos] ?? " ");
  const afterCursor = text.slice(cursorPos + 1);

  return (
    <Box flexDirection="column">
      <Box>
        {prompt ? <Text color={promptColor} bold>{prompt}</Text> : null}
        {text === "" && placeholder ? (
          <Text color={placeholderColor}>{placeholder}</Text>
        ) : (
          <>
            <Text>{beforeCursor}</Text>
            <Text inverse={!showCursor} bold={showCursor}>{cursorChar}</Text>
            <Text>{afterCursor}</Text>
          </>
        )}
      </Box>
      {suggestions.length > 0 && (
        <Box flexDirection="column" marginLeft={prompt.length}>
          {suggestions.map((s, i) => (
            <Text key={s.value} inverse={i === selectedSuggestion} dimColor={i !== selectedSuggestion}>
              {s.label}{s.description ? ` \u2014 ${s.description}` : ""}
            </Text>
          ))}
        </Box>
      )}
    </Box>
  );
}
