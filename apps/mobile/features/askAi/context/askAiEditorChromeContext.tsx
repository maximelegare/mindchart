import React, { useCallback, useEffect, useMemo } from "react";
import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  AndroidSoftInputModes,
  KeyboardController,
} from "react-native-keyboard-controller";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { useAskAiKeyboardOverlap } from "../hooks/useAskAiKeyboardOverlap";

type AskAiEditorChrome = {
  noteEditorActive: SharedValue<number>;
  noteEditorLift: SharedValue<number>;
  composerFocused: SharedValue<number>;
  keyboardOverlap: SharedValue<number>;
  setComposerFocused: (focused: boolean) => void;
  setNoteEditorActive: (active: boolean, options?: { lift?: boolean }) => void;
};

const AskAiEditorChromeContext = React.createContext<AskAiEditorChrome | null>(
  null
);

const setAndroidAdjustNothing = (active: boolean) => {
  if (Platform.OS !== "android") return;
  if (active) {
    KeyboardController.setInputMode(
      AndroidSoftInputModes.SOFT_INPUT_ADJUST_NOTHING
    );
    return;
  }
  KeyboardController.setDefaultMode();
};

export const AskAiEditorChromeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const insets = useSafeAreaInsets();
  const noteEditorActive = useSharedValue(0);
  const noteEditorLift = useSharedValue(0);
  const composerFocused = useSharedValue(0);
  const keyboardOverlap = useAskAiKeyboardOverlap(
    insets.bottom,
    composerFocused,
    noteEditorLift
  );
  const setComposerFocused = useCallback(
    (focused: boolean) => {
      composerFocused.value = focused ? 1 : 0;
    },
    [composerFocused]
  );
  const setNoteEditorActive = useCallback(
    (active: boolean, options?: { lift?: boolean }) => {
      noteEditorActive.value = active ? 1 : 0;
      noteEditorLift.value = active && options?.lift ? 1 : 0;
      if (active) composerFocused.value = 0;
      setAndroidAdjustNothing(active);
    },
    [composerFocused, noteEditorActive, noteEditorLift]
  );
  const value = useMemo(
    () => ({
      noteEditorActive,
      noteEditorLift,
      composerFocused,
      keyboardOverlap,
      setComposerFocused,
      setNoteEditorActive,
    }),
    [
      composerFocused,
      keyboardOverlap,
      noteEditorActive,
      noteEditorLift,
      setComposerFocused,
      setNoteEditorActive,
    ]
  );

  useEffect(() => {
    return () => {
      setAndroidAdjustNothing(false);
    };
  }, []);

  return (
    <AskAiEditorChromeContext.Provider value={value}>
      {children}
    </AskAiEditorChromeContext.Provider>
  );
};

export const useAskAiEditorChrome = () => {
  const value = React.useContext(AskAiEditorChromeContext);
  if (!value) {
    throw new Error(
      "useAskAiEditorChrome must be used within AskAiEditorChromeProvider"
    );
  }
  return value;
};
