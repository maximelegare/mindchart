import { useEffect, useRef, useState } from "react";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useAppLock } from "@/features/lockScreen/context/appLockProvider";
import { getFunctionRuntime } from "@/features/llama/runtime/functionRuntime";
import { shouldInitOnLaunch } from "../services/aiManager";

export const useAiLaunchInit = () => {
  const {
    whisper,
    llamaChat,
    llamaEmbeddings,
    llamaDecision,
    llamaFunction,
    aiInitModes,
  } = useAISettingsPreferences();

  const {
    initializeModel,
    modelFiles,
    hasCheckedDownloadedModels,
    isReady: whisperReady,
  } = useWhisper();

  const {
    initializeChatModel,
    initializeFunctionModel,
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
        label: `embeddings (${llamaEmbeddings})`,
        run: () => initializeEmbeddingModel(llamaEmbeddings),
      });
    }
    if (
      shouldInitOnLaunch("whisper") &&
      !!modelFiles[whisper] &&
      !whisperReady
    ) {
      jobs.push({
        label: `whisper (${whisper})`,
        run: () => initializeModel(whisper),
      });
    }
    if (
      shouldInitOnLaunch("llamaChat") &&
      !!chatFiles[llamaChat] &&
      !chatReady
    ) {
      jobs.push({
        label: `llamaChat (${llamaChat})`,
        run: () => initializeChatModel(llamaChat),
      });
    }
    if (
      shouldInitOnLaunch("llamaFunction") &&
      !!chatFiles[llamaFunction] &&
      !getFunctionRuntime()
    ) {
      jobs.push({
        label: `llamaFunction (${llamaFunction})`,
        run: () => initializeFunctionModel(llamaFunction),
      });
    }
    if (
      shouldInitOnLaunch("llamaDecision") &&
      !!decisionFiles[llamaDecision] &&
      !decisionReady
    ) {
      jobs.push({
        label: `llamaDecision (${llamaDecision})`,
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
          console.warn(`[AI] ${job.label} failed to init [launch]:`, error);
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
    initializeFunctionModel,
    initializeModel,
    isLockReady,
    isLocked,
    llamaChat,
    llamaDecision,
    llamaEmbeddings,
    llamaFunction,
    modelFiles,
    whisper,
    whisperReady,
  ]);

  return {
    isInitializing: isLaunchInitializing,
  };
};
