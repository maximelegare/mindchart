import { useEffect, useRef, useState } from "react";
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
    isInitializing: whisperInitializing,
  } = useWhisper();

  const {
    initializeChatModel,
    downloadedModels: chatFiles,
    hasCheckedLocalModels,
    isReady: chatReady,
    isInitializingChat,
  } = useLlamaChat();

  const {
    initializeEmbeddingModel,
    downloadedModels: embeddingFiles,
    isReady: embeddingsReady,
    isInitializingEmbedding,
  } = useLlamaEmbeddings();

  const {
    initializeDecisionModel,
    downloadedModels: decisionFiles,
    isReady: decisionReady,
    isInitializingDecision,
  } = useLlamaDecision();

  const { isLocked, isReady: isLockReady } = useAppLock();
  const hasAttempted = useRef(false);
  const [isLaunchInitializing, setIsLaunchInitializing] = useState(false);

  const diskReady = !!hasCheckedDownloadedModels && !!hasCheckedLocalModels;

  useEffect(() => {
    if (hasAttempted.current) return;
    if (!diskReady || !isLockReady || isLocked) return;

    const jobs: Array<{ label: string; run: () => Promise<void> }> = [];

    if (
      shouldInitOnLaunch("embeddings") &&
      !!embeddingFiles[llamaEmbeddings] &&
      !embeddingsReady
    ) {
      jobs.push({
        label: "embeddings",
        run: () => initializeEmbeddingModel(llamaEmbeddings),
      });
    }
    if (
      shouldInitOnLaunch("whisper") &&
      !!modelFiles[whisper] &&
      !whisperReady
    ) {
      jobs.push({
        label: "whisper",
        run: () => initializeModel(whisper),
      });
    }
    if (
      shouldInitOnLaunch("llamaChat") &&
      !!chatFiles[llamaChat] &&
      !chatReady
    ) {
      jobs.push({
        label: "llama chat",
        run: () => initializeChatModel(llamaChat),
      });
    }
    if (
      shouldInitOnLaunch("llamaDecision") &&
      !!decisionFiles[llamaDecision] &&
      !decisionReady
    ) {
      jobs.push({
        label: "decision",
        run: () => initializeDecisionModel(llamaDecision),
      });
    }

    hasAttempted.current = true;
    if (jobs.length === 0) return;

    setIsLaunchInitializing(true);
    void (async () => {
      for (const job of jobs) {
        try {
          await job.run();
        } catch (error) {
          console.warn(
            `AI manager failed to init ${job.label} on launch:`,
            error
          );
        }
      }
      setIsLaunchInitializing(false);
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

  return {
    isInitializing:
      isLaunchInitializing ||
      whisperInitializing ||
      isInitializingChat ||
      isInitializingEmbedding ||
      isInitializingDecision,
  };
};
