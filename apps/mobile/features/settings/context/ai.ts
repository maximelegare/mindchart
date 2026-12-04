import { create } from "zustand";
import { AIProviders } from "../features/ai/types/ai";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import {
  DEFAULT_AI_INIT_MODES,
  ensureAiInitModes,
  type AiEngineId,
  type AiInitMode,
  type AiInitModes,
} from "@/features/aiManager/data/aiInitMode";

import { persist } from "zustand/middleware";
import { mmkv } from "@/context/bridge/zustand_mmkv";

const DEFAULT_LLAMA_CHAT_MODEL = (Object.keys(CHAT_MODELS)[0] ??
  "QWEN2_5_OMNI_3B") as keyof typeof CHAT_MODELS;
const DEFAULT_LLAMA_EMBEDDINGS_MODEL = (Object.keys(EMBEDDINGS_MODELS)[0] ??
  "EMBEDDINGGEMMA_2") as keyof typeof EMBEDDINGS_MODELS;
const DEFAULT_LLAMA_DECISION_MODEL = (Object.keys(DECISION_MODELS)[0] ??
  "JULIA_1_BF16") as keyof typeof DECISION_MODELS;
const DEFAULT_LLAMA_FUNCTION_MODEL = (Object.keys(FUNCTION_MODELS)[0] ??
  "FUNCTIONGEMMA_270M_Q8") as keyof typeof FUNCTION_MODELS;

const ensureValidLlamaChatModel = (modelId?: string) =>
  (modelId && modelId in CHAT_MODELS
    ? modelId
    : DEFAULT_LLAMA_CHAT_MODEL) as keyof typeof CHAT_MODELS;

const ensureValidLlamaEmbeddingsModel = (modelId?: string) =>
  (modelId && modelId in EMBEDDINGS_MODELS
    ? modelId
    : DEFAULT_LLAMA_EMBEDDINGS_MODEL) as keyof typeof EMBEDDINGS_MODELS;

const ensureValidLlamaDecisionModel = (modelId?: string) =>
  (modelId && modelId in DECISION_MODELS
    ? modelId
    : DEFAULT_LLAMA_DECISION_MODEL) as keyof typeof DECISION_MODELS;

const ensureValidLlamaFunctionModel = (modelId?: string) =>
  (modelId && modelId in FUNCTION_MODELS
    ? modelId
    : DEFAULT_LLAMA_FUNCTION_MODEL) as keyof typeof FUNCTION_MODELS;

export type UserAISettingsPreferences = {
  whisper: string;
  llamaChat: keyof typeof CHAT_MODELS;
  llamaEmbeddings: keyof typeof EMBEDDINGS_MODELS;
  llamaDecision: keyof typeof DECISION_MODELS;
  llamaFunction: keyof typeof FUNCTION_MODELS;
  aiProviders: AIProviders;
  aiInitModes: AiInitModes;
  setWhisperModel: (modelId: string) => void;
  setLlamaChatModel: (modelId: keyof typeof CHAT_MODELS) => void;
  setLlamaEmbeddingsModel: (modelId: keyof typeof EMBEDDINGS_MODELS) => void;
  setLlamaDecisionModel: (modelId: keyof typeof DECISION_MODELS) => void;
  setLlamaFunctionModel: (modelId: keyof typeof FUNCTION_MODELS) => void;
  setAIProviders: (
    providers:
      | Partial<AIProviders>
      | ((previousProviders: AIProviders) => AIProviders)
  ) => void;
  setAiInitMode: (engine: AiEngineId, mode: AiInitMode) => void;
};

export const useAISettingsPreferences = create<UserAISettingsPreferences>()(
  persist(
    (set) => ({
      whisper: "tiny",
      llamaChat: DEFAULT_LLAMA_CHAT_MODEL,
      llamaEmbeddings: DEFAULT_LLAMA_EMBEDDINGS_MODEL,
      llamaDecision: DEFAULT_LLAMA_DECISION_MODEL,
      llamaFunction: DEFAULT_LLAMA_FUNCTION_MODEL,
      aiProviders: {
        whisper: "local",
        llamaChat: "local",
        embeddings: "local",
      },
      aiInitModes: DEFAULT_AI_INIT_MODES,
      setWhisperModel: (modelId: string) => set({ whisper: modelId }),
      setLlamaChatModel: (modelId: keyof typeof CHAT_MODELS) =>
        set({ llamaChat: ensureValidLlamaChatModel(modelId) }),
      setLlamaEmbeddingsModel: (modelId: keyof typeof EMBEDDINGS_MODELS) =>
        set({ llamaEmbeddings: ensureValidLlamaEmbeddingsModel(modelId) }),
      setLlamaDecisionModel: (modelId: keyof typeof DECISION_MODELS) =>
        set({ llamaDecision: ensureValidLlamaDecisionModel(modelId) }),
      setLlamaFunctionModel: (modelId: keyof typeof FUNCTION_MODELS) =>
        set({ llamaFunction: ensureValidLlamaFunctionModel(modelId) }),
      setAIProviders: (providers) =>
        set((state) => ({
          aiProviders:
            typeof providers === "function"
              ? providers(state.aiProviders)
              : { ...state.aiProviders, ...providers },
        })),
      setAiInitMode: (engine, mode) =>
        set((state) => ({
          aiInitModes: { ...state.aiInitModes, [engine]: mode },
        })),
    }),
    {
      ...mmkv("settings"),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState ??
          {}) as Partial<UserAISettingsPreferences> & {
          autoConnect?: boolean;
          llamaChatReasoning?: boolean;
          embeddingsVectorsModelId?: string | null;
        };
        const {
          autoConnect: _removedAutoConnect,
          llamaChatReasoning: _removedReasoning,
          embeddingsVectorsModelId: _removedEmbeddingsVectorsModelId,
          ...persistedRest
        } = persisted;
        return {
          ...currentState,
          ...persistedRest,
          llamaChat: ensureValidLlamaChatModel(persisted.llamaChat),
          llamaEmbeddings: ensureValidLlamaEmbeddingsModel(
            persisted.llamaEmbeddings
          ),
          llamaDecision: ensureValidLlamaDecisionModel(persisted.llamaDecision),
          llamaFunction: ensureValidLlamaFunctionModel(persisted.llamaFunction),
          aiInitModes: ensureAiInitModes(persisted.aiInitModes),
        } as UserAISettingsPreferences;
      },
    }
  )
);
