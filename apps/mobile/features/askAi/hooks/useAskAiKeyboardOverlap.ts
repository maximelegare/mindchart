import { useSharedValue } from "react-native-reanimated";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { ASK_AI_CHIP_BAR_HEIGHT } from "../components/askAiComposerChips";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";

/** Distance the composer already sits above the screen bottom (tab bar + radius). */
export const ASK_AI_KEYBOARD_OFFSET =
  LAYOUT_SIZES.TAB_BAR_HEIGHT + LAYOUT_SIZES.TAB_TOP_RADIUS;

const closedOverlap = (height: number, editing: boolean) => {
  "worklet";
  if (editing || height <= 0) return 0;
  return Math.max(0, height - ASK_AI_KEYBOARD_OFFSET) + ASK_AI_CHIP_BAR_HEIGHT;
};

/** Keyboard inset. Set once when the keyboard starts opening; cleared as soon as it starts hiding. */
export const useAskAiKeyboardOverlap = () => {
  const { noteEditorActive } = useAskAiEditorChrome();
  const overlap = useSharedValue(0);

  const openTo = (height: number) => {
    "worklet";
    overlap.value = closedOverlap(height, noteEditorActive.value > 0);
  };

  useKeyboardHandler(
    {
      onStart: (event) => {
        "worklet";
        if (noteEditorActive.value > 0 || event.progress === 0) {
          overlap.value = 0;
          return;
        }
        if (overlap.value > 0) return;
        if (event.height > 0) openTo(event.height);
      },
      onMove: (event) => {
        "worklet";
        if (noteEditorActive.value > 0 || overlap.value > 0) return;
        if (event.progress <= 0 || event.height <= 0) return;
        openTo(event.height / event.progress);
      },
      onEnd: (event) => {
        "worklet";
        if (noteEditorActive.value > 0 || event.height <= 0) {
          overlap.value = 0;
          return;
        }
        if (overlap.value <= 0) openTo(event.height);
      },
    },
    []
  );

  return overlap;
};
