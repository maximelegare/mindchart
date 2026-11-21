import { useEffect, useRef } from "react";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useAppLock } from "@/features/lockScreen/context/appLockProvider";
import { shouldInitOnLaunch } from "../services/aiManager";

export const useAiLaunchInit = () => {
  const { whisper, llamaChat, llamaEmbeddings, llamaDecision, aiInitModes } =
    useAISettingsPreferences();

  const {
    initializeModel,
    modelFiles,
    hasCheckedDownloadedModels,
    isReady: whisperReady,
  } = useWhisper();

  const {
    initializeChatModel,
    downloadedModels: chatFiles,
    hasCheckedLocalModels,
    isReady: chatReady,
  } = useLlamaChat();

  const {
    initializeEmbeddingModel,
    downloadedModels: embeddingFiles,
    isReady: embeddingsReady,
  } = useLlamaEmbeddings();

  const {
    initializeDecisionModel,
    downloadedModels: decisionFiles,
    isReady: decisionReady,
  } = useLlamaDecision();

  const { isLocked, isReady: isLockReady } = useAppLock();
  const hasAttempted = useRef(false);

  const diskReady = !!hasCheckedDownloadedModels && !!hasCheckedLocalModels;

  useEffect(() => {
    if (hasAttempted.current) return;
    if (!diskReady || !isLockReady || isLocked) return;

    hasAttempted.current = true;

    const run = async (
      label: string,
      shouldRun: boolean,
      fn: () => Promise<void>
    ) => {
      if (!shouldRun) return;
      try {
        await fn();
      } catch (error) {
        console.warn(`AI manager failed to init ${label} on launch:`, error);
      }
    };

    void (async () => {
      await run(
        "embeddings",
        shouldInitOnLaunch("embeddings") &&
          !!embeddingFiles[llamaEmbeddings] &&
          !embeddingsReady,
        () => initializeEmbeddingModel(llamaEmbeddings)
      );
      await run(
        "whisper",
        shouldInitOnLaunch("whisper") && !!modelFiles[whisper] && !whisperReady,
        () => initializeModel(whisper)
      );
      await run(
        "llama chat",
        shouldInitOnLaunch("llamaChat") && !!chatFiles[llamaChat] && !chatReady,
        () => initializeChatModel(llamaChat)
      );
      await run(
        "decision",
        shouldInitOnLaunch("llamaDecision") &&
          !!decisionFiles[llamaDecision] &&
          !decisionReady,
        () => initializeDecisionModel(llamaDecision)
      );
    })();
  }, [
    aiInitModes,
    chatFiles,
    chatReady,
    decisionFiles,
    decisionReady,
    diskReady,
    embeddingFiles,
    embeddingsReady,
    initializeChatModel,
    initializeDecisionModel,
    initializeEmbeddingModel,
    initializeModel,
    isLockReady,
    isLocked,
    llamaChat,
    llamaDecision,
    llamaEmbeddings,
    modelFiles,
    whisper,
    whisperReady,
  ]);
};
