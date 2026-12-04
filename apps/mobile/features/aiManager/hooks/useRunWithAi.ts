import { useCallback, useEffect, useMemo } from "react";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { getChatRuntime } from "@/features/llama/runtime/chatRuntime";
import { getDecisionRuntime } from "@/features/llama/runtime/decisionRuntime";
import { getFunctionRuntime } from "@/features/llama/runtime/functionRuntime";
import { getEmbeddingRuntime } from "@/features/llama/runtime/embeddingsRuntime";
import { getWhisperRuntime } from "@/features/whisper/runtime/whisperRuntime";
import type { AiEngineId } from "../data/aiInitMode";
import type { AiEngineHandle, AiInitState } from "../data/aiEngineSession";
import { getAiInitMode } from "../services/aiManager";
import { setAiEngineHandle } from "../services/aiEngineRegistry";
import {
  runWithAiEngine,
  type RunWithAiOptions,
} from "../services/runWithAiEngine";

const CHAT_MODEL_KEYS = Object.keys(CHAT_MODELS);
const DECISION_MODEL_KEYS = Object.keys(DECISION_MODELS);
const FUNCTION_MODEL_KEYS = Object.keys(FUNCTION_MODELS);
const EMBEDDING_MODEL_KEYS = Object.keys(EMBEDDINGS_MODELS);
const WHISPER_MODEL_KEYS = WHISPER_MODELS.map((model) => model.id);

const pickDownloadedKey = (
  preferred: string | undefined,
  downloaded: Record<string, unknown>,
  engineKeys: string[]
) => {
  if (preferred && engineKeys.includes(preferred) && downloaded[preferred]) {
    return preferred;
  }
  return engineKeys.find((key) => downloaded[key]);
};

const createHandle = ({
  engine,
  engineKeys,
  preferred,
  downloaded,
  isReady,
  isBusy,
  initModel,
  unload,
}: {
  engine: AiEngineId;
  engineKeys: string[];
  preferred: string | undefined;
  downloaded: Record<string, unknown>;
  isReady: () => boolean;
  isBusy: () => boolean;
  initModel: (key: string) => Promise<unknown>;
  unload: () => Promise<void>;
}): AiEngineHandle => ({
  engine,
  snapshot: (): AiInitState => {
    const modelId =
      pickDownloadedKey(preferred, downloaded, engineKeys) ?? null;
    return {
      engine,
      mode: getAiInitMode(engine),
      modelId,
      available: !!modelId,
      ready: isReady(),
    };
  },
  init: async () => {
    if (isReady()) return true;
    if (isBusy()) return false;
    const key = pickDownloadedKey(preferred, downloaded, engineKeys);
    if (!key) return false;
    await initModel(key);
    return isReady();
  },
  unload,
});

export const useRunWithAi = () => {
  const { whisper, llamaChat, llamaEmbeddings, llamaDecision, llamaFunction } =
    useAISettingsPreferences();

  const {
    modelFiles,
    isInitializing: isInitializingWhisper,
    initializeModel,
    releaseAll,
  } = useWhisper();

  const {
    downloadedModels,
    isInitializingChat,
    isInitializingEmbedding,
    isInitializingFunction,
    isInitializingDecision,
    initializeChatModel,
    initializeEmbeddingModel,
    initializeFunctionModel,
    initializeDecisionModel,
    releaseChat,
    releaseEmbedding,
    releaseFunction,
    releaseDecision,
  } = useLlamaChat();

  const handles = useMemo(
    () =>
      ({
        whisper: createHandle({
          engine: "whisper",
          engineKeys: WHISPER_MODEL_KEYS,
          preferred: whisper,
          downloaded: modelFiles,
          isReady: () => !!getWhisperRuntime(),
          isBusy: () => isInitializingWhisper,
          initModel: initializeModel,
          unload: releaseAll,
        }),
        llamaChat: createHandle({
          engine: "llamaChat",
          engineKeys: CHAT_MODEL_KEYS,
          preferred: llamaChat,
          downloaded: downloadedModels,
          isReady: () => !!getChatRuntime(),
          isBusy: () => isInitializingChat,
          initModel: initializeChatModel,
          unload: releaseChat,
        }),
        llamaFunction: createHandle({
          engine: "llamaFunction",
          engineKeys: FUNCTION_MODEL_KEYS,
          preferred: llamaFunction,
          downloaded: downloadedModels,
          isReady: () => !!getFunctionRuntime(),
          isBusy: () => isInitializingFunction,
          initModel: initializeFunctionModel,
          unload: releaseFunction,
        }),
        llamaDecision: createHandle({
          engine: "llamaDecision",
          engineKeys: DECISION_MODEL_KEYS,
          preferred: llamaDecision,
          downloaded: downloadedModels,
          isReady: () => !!getDecisionRuntime(),
          isBusy: () => isInitializingDecision,
          initModel: initializeDecisionModel,
          unload: releaseDecision,
        }),
        embeddings: createHandle({
          engine: "embeddings",
          engineKeys: EMBEDDING_MODEL_KEYS,
          preferred: llamaEmbeddings,
          downloaded: downloadedModels,
          isReady: () => !!getEmbeddingRuntime(),
          isBusy: () => isInitializingEmbedding,
          initModel: initializeEmbeddingModel,
          unload: releaseEmbedding,
        }),
      }) satisfies Record<AiEngineId, AiEngineHandle>,
    [
      downloadedModels,
      initializeChatModel,
      initializeDecisionModel,
      initializeEmbeddingModel,
      initializeFunctionModel,
      initializeModel,
      isInitializingChat,
      isInitializingDecision,
      isInitializingEmbedding,
      isInitializingFunction,
      isInitializingWhisper,
      llamaChat,
      llamaDecision,
      llamaEmbeddings,
      llamaFunction,
      modelFiles,
      releaseAll,
      releaseChat,
      releaseDecision,
      releaseEmbedding,
      releaseFunction,
      whisper,
    ]
  );

  useEffect(() => {
    (Object.keys(handles) as AiEngineId[]).forEach((engine) => {
      setAiEngineHandle(engine, handles[engine]);
    });
  }, [handles]);

  return useCallback(
    <T>(
      engine: AiEngineId,
      run: (state: AiInitState) => Promise<T>,
      options?: RunWithAiOptions
    ) => runWithAiEngine(handles[engine], run, options),
    [handles]
  );
};
