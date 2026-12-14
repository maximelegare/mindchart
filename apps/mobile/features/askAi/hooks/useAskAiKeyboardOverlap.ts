import {
  useAnimatedReaction,
  useSharedValue,
  type SharedValue,
} from "react-native-reanimated";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { LAYOUT_SIZES } from "@/components/layout/constants";

/** Gap between the composer card and the tab bar. */
export const ASK_AI_TOOLBAR_GAP = 10;
/** Gap between the composer card and the keyboard. */
export const ASK_AI_KEYBOARD_GAP = 8;
/** Distance the composer already sits above the screen bottom. */
export const ASK_AI_KEYBOARD_OFFSET =
  LAYOUT_SIZES.TAB_BAR_HEIGHT + ASK_AI_TOOLBAR_GAP;

const openedLift = (height: number, safeBottom: number) => {
  "worklet";
  if (height <= 0) return 0;
  const openedOffset =
    ASK_AI_KEYBOARD_OFFSET - ASK_AI_KEYBOARD_GAP + safeBottom;
  return Math.max(0, height - openedOffset);
};

/** Keyboard inset. Snaps on when the keyboard starts opening; clears as soon as it starts hiding. */
export const useAskAiKeyboardOverlap = (
  safeBottom: number,
  composerFocused: SharedValue<number>,
  noteEditorLift: SharedValue<number>
) => {
  const overlap = useSharedValue(0);
  const closing = useSharedValue(0);
  const lastHeight = useSharedValue(0);

  const applyOverlap = () => {
    "worklet";
    if (
      closing.value === 1 ||
      lastHeight.value <= 0 ||
      (composerFocused.value === 0 && noteEditorLift.value === 0)
    ) {
      overlap.value = 0;
      return;
    }
    overlap.value = openedLift(lastHeight.value, safeBottom);
  };

  useAnimatedReaction(
    () => composerFocused.value + noteEditorLift.value,
    () => {
      applyOverlap();
    }
  );

  useKeyboardHandler(
    {
      onStart: (event) => {
        "worklet";
        // Destination values: progress 1 = appearing, 0 = hiding.
        if (event.progress !== 1) {
          closing.value = 1;
          lastHeight.value = 0;
          overlap.value = 0;
          return;
        }
        closing.value = 0;
        lastHeight.value = event.height;
        applyOverlap();
      },
      onMove: (event) => {
        "worklet";
        if (closing.value === 1 || event.progress <= 0) {
          lastHeight.value = 0;
          overlap.value = 0;
          return;
        }
        if (overlap.value > 0) return;
        lastHeight.value = event.height / Math.max(event.progress, 0.01);
        applyOverlap();
      },
      onEnd: (event) => {
        "worklet";
        if (event.progress !== 1) {
          closing.value = 1;
          lastHeight.value = 0;
          overlap.value = 0;
          return;
        }
        closing.value = 0;
        lastHeight.value = event.height;
        applyOverlap();
      },
    },
    [safeBottom]
  );

  return overlap;
};
