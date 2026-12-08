import React, { useCallback, useEffect, useMemo } from "react";
import { Platform } from "react-native";
import {
  AndroidSoftInputModes,
  KeyboardController,
} from "react-native-keyboard-controller";
import { useSharedValue, type SharedValue } from "react-native-reanimated";

type AskAiEditorChrome = {
  noteEditorActive: SharedValue<number>;
  composerExtraHeight: SharedValue<number>;
  toolsProgress: SharedValue<number>;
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
  const noteEditorActive = useSharedValue(0);
  const composerExtraHeight = useSharedValue(0);
  const toolsProgress = useSharedValue(0);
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
      composerExtraHeight,
      toolsProgress,
      setNoteEditorActive,
    }),
    [composerExtraHeight, noteEditorActive, setNoteEditorActive, toolsProgress]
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
