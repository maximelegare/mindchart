import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import type { AiEngineId } from "../data/aiInitMode";
import { isAiDisabled } from "../services/aiManager";

const CHAT_MODEL_KEYS = Object.keys(CHAT_MODELS);
const DECISION_MODEL_KEYS = Object.keys(DECISION_MODELS);
const FUNCTION_MODEL_KEYS = Object.keys(FUNCTION_MODELS);
const EMBEDDING_MODEL_KEYS = Object.keys(EMBEDDINGS_MODELS);
const WHISPER_MODEL_KEYS = WHISPER_MODELS.map((model) => model.id);

const hasDownloadedKey = (
  preferred: string | undefined,
  downloaded: Record<string, unknown>,
  engineKeys: string[]
) => {
  if (preferred && engineKeys.includes(preferred) && downloaded[preferred]) {
    return true;
  }
  return engineKeys.some((key) => downloaded[key]);
};

export const useCanUseAiEngine = (engine: AiEngineId) => {
  const {
    whisper,
    llamaChat,
    llamaEmbeddings,
    llamaDecision,
    llamaFunction,
    aiInitModes,
  } = useAISettingsPreferences();
  const { modelFiles, hasCheckedDownloadedModels } = useWhisper();
  const { downloadedModels, hasCheckedLocalModels } = useLlamaChat();

  if (aiInitModes[engine] === "disabled" || isAiDisabled(engine)) return false;

  if (engine === "whisper") {
    if (!hasCheckedDownloadedModels) return true;
    return hasDownloadedKey(whisper, modelFiles, WHISPER_MODEL_KEYS);
  }

  if (!hasCheckedLocalModels) return true;

  if (engine === "llamaChat") {
    return hasDownloadedKey(llamaChat, downloadedModels, CHAT_MODEL_KEYS);
  }
  if (engine === "llamaFunction") {
    return hasDownloadedKey(
      llamaFunction,
      downloadedModels,
      FUNCTION_MODEL_KEYS
    );
  }
  if (engine === "llamaDecision") {
    return hasDownloadedKey(
      llamaDecision,
      downloadedModels,
      DECISION_MODEL_KEYS
    );
  }
  return hasDownloadedKey(
    llamaEmbeddings,
    downloadedModels,
    EMBEDDING_MODEL_KEYS
  );
};
