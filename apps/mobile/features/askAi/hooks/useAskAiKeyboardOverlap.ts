import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { useKeyboardHandler } from "react-native-keyboard-controller";
import { LAYOUT_SIZES } from "@/components/layout/constants";

/** Gap between the composer card and the tab bar. */
export const ASK_AI_TOOLBAR_GAP = 10;
/** Gap between the composer card and the keyboard. */
export const ASK_AI_KEYBOARD_GAP = 8;
/** Distance the composer already sits above the screen bottom. */
export const ASK_AI_KEYBOARD_OFFSET =
  LAYOUT_SIZES.TAB_BAR_HEIGHT + ASK_AI_TOOLBAR_GAP;

const openedLift = (height: number, safeBottom: number, suppress: boolean) => {
  "worklet";
  if (suppress || height <= 0) return 0;
  const openedOffset =
    ASK_AI_KEYBOARD_OFFSET - ASK_AI_KEYBOARD_GAP + safeBottom;
  return Math.max(0, height - openedOffset);
};

/** Keyboard inset. Snaps on when the keyboard starts opening; clears as soon as it starts hiding. */
export const useAskAiKeyboardOverlap = (
  safeBottom: number,
  noteEditorActive: SharedValue<number>,
  noteEditorLift: SharedValue<number>
) => {
  const overlap = useSharedValue(0);
  const closing = useSharedValue(0);

  const suppressLift = () => {
    "worklet";
    return noteEditorActive.value > 0 && noteEditorLift.value === 0;
  };

  const openTo = (height: number) => {
    "worklet";
    overlap.value = openedLift(height, safeBottom, suppressLift());
  };

  useKeyboardHandler(
    {
      onStart: (event) => {
        "worklet";
        // Destination values: progress 1 = appearing, 0 = hiding.
        if (event.progress !== 1) {
          closing.value = 1;
          overlap.value = 0;
          return;
        }
        closing.value = 0;
        if (suppressLift()) {
          overlap.value = 0;
          return;
        }
        openTo(event.height);
      },
      onMove: (event) => {
        "worklet";
        if (closing.value === 1 || event.progress <= 0 || suppressLift()) {
          overlap.value = 0;
          return;
        }
        if (overlap.value > 0) return;
        openTo(event.height / Math.max(event.progress, 0.01));
      },
      onEnd: (event) => {
        "worklet";
        if (event.progress !== 1) {
          closing.value = 1;
          overlap.value = 0;
          return;
        }
        closing.value = 0;
        if (suppressLift()) {
          overlap.value = 0;
          return;
        }
        openTo(event.height);
      },
    },
    [safeBottom]
  );

  return overlap;
};
