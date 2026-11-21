import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { useSegments } from "expo-router";
import { useModal } from "@/components/ui/modal/modal";
import { LoadingState } from "@/components/ui/modal/custom/loadingState/loadingState";
import { useAiLaunchInit } from "../hooks/useAiLaunchInit";
import { useRunWithAi } from "../hooks/useRunWithAi";
import { getAiInitModes } from "./aiManager";
import { logAiEvent } from "./aiLog";
import { settingsAiConnectingTitle } from "../labels/aiInitModeLabels";

export const AiManagerService = ({ children }: { children: ReactNode }) => {
  useRunWithAi();
  const { isInitializing } = useAiLaunchInit();
  const { openModal, closeModal } = useModal();
  const segments = useSegments();
  const isAppReady = segments[0] === "(tabs)" || segments[0] === "(stack)";
  const connectingModalOpen = useRef(false);

  useEffect(() => {
    logAiEvent("manager", `ready ${JSON.stringify(getAiInitModes())}`);
  }, []);

  useEffect(() => {
    if (!isAppReady) return;

    if (isInitializing) {
      connectingModalOpen.current = true;
      openModal({
        dismissOnBackgroundPress: false,
        aboveBottomSheet: true,
        customContent: () => (
          <LoadingState title={settingsAiConnectingTitle()} size="large" />
        ),
      });
      return;
    }

    if (connectingModalOpen.current) {
      connectingModalOpen.current = false;
      closeModal();
    }
  }, [isInitializing, isAppReady, openModal, closeModal]);

  return <>{children}</>;
};
