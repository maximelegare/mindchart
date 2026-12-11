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
  keyboardOverlap: SharedValue<number>;
  setNoteEditorActive: (active: boolean) => void;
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
  const keyboardOverlap = useAskAiKeyboardOverlap(
    insets.bottom,
    noteEditorActive
  );
  const setNoteEditorActive = useCallback(
    (active: boolean) => {
      noteEditorActive.value = active ? 1 : 0;
      setAndroidAdjustNothing(active);
    },
    [noteEditorActive]
  );
  const value = useMemo(
    () => ({
      noteEditorActive,
      keyboardOverlap,
      setNoteEditorActive,
    }),
    [keyboardOverlap, noteEditorActive, setNoteEditorActive]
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
