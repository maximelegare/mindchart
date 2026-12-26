import React, {
  createContext,
  useState,
  useCallback,
  useMemo,
  useEffect,
} from "react";
import RNBlobUtil from "react-native-blob-util";
import { initLlama, type LlamaContext as NativeLlamaContext } from "llama.rn";
import { ModelDownloader } from "@/features/llama/utils/modelDownloader";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import {
  getDecisionRuntime,
  getDecisionRuntimeModelId,
  setDecisionRuntime,
} from "@/features/llama/runtime/decisionRuntime";
import {
  getFunctionRuntime,
  getFunctionRuntimeModelId,
  setFunctionRuntime,
} from "@/features/llama/runtime/functionRuntime";
import {
  getEmbeddingRuntime,
  getEmbeddingRuntimeModelId,
  setEmbeddingRuntime,
} from "@/features/llama/runtime/embeddingsRuntime";
import {
  getChatRuntime,
  getChatRuntimeModelId,
  setChatRuntime,
} from "@/features/llama/runtime/chatRuntime";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { useModal } from "@/components/ui/modal/modal";

interface LlamaState {
  chatContext: NativeLlamaContext | null;
  embeddingContext: NativeLlamaContext | null;
  functionContext: NativeLlamaContext | null;
  decisionContext: NativeLlamaContext | null;

  currentChatModelId: string | null;
  currentEmbeddingModelId: string | null;
  currentFunctionModelId: string | null;
  currentDecisionModelId: string | null;

  isDownloading: boolean;
  activeDownloadModelId: string | null;
  isInitializingChat: boolean;
  isInitializingEmbedding: boolean;
  isInitializingFunction: boolean;
  isInitializingDecision: boolean;

  downloadProgress: Record<string, number>;
  downloadedModels: Record<string, boolean>;
  hasCheckedLocalModels: boolean;
}

interface LlamaActions {
  downloadModel: (modelKey: string) => Promise<void>;
  initializeChatModel: (modelKey: string) => Promise<void>;
  initializeEmbeddingModel: (modelKey: string) => Promise<void>;
  initializeFunctionModel: (modelKey: string) => Promise<void>;
  initializeDecisionModel: (modelKey: string) => Promise<void>;

  releaseChat: () => Promise<void>;
  releaseEmbedding: () => Promise<void>;
  releaseFunction: () => Promise<void>;
  releaseDecision: () => Promise<void>;
  releaseAll: () => Promise<void>;

  checkLocalModels: () => Promise<void>;
  deleteModel: (modelKey: string) => Promise<void>;
}

const MODELS = {
  ...CHAT_MODELS,
  ...EMBEDDINGS_MODELS,
  ...FUNCTION_MODELS,
  ...DECISION_MODELS,
};

export const LlamaContextInstance = createContext<
  (LlamaState & LlamaActions) | null
>(null);

export const LlamaProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<LlamaState>({
    chatContext: null,
    embeddingContext: null,
    functionContext: null,
    decisionContext: null,

    currentChatModelId: null,
    currentEmbeddingModelId: null,
    currentFunctionModelId: null,
    currentDecisionModelId: null,

    isDownloading: false,
    activeDownloadModelId: null,
    isInitializingChat: false,
    isInitializingEmbedding: false,
    isInitializingFunction: false,
    isInitializingDecision: false,

    downloadProgress: {},
    downloadedModels: {},
    hasCheckedLocalModels: false,
  });

  const downloader = useMemo(() => new ModelDownloader(), []);
  const { openModal, closeModal } = useModal();

  // -----------------------------
  // Check local models
  // -----------------------------

  const checkLocalModels = useCallback(async () => {
    const results: Record<string, boolean> = {};
    const modelDir = `${RNBlobUtil.fs.dirs.DocumentDir}/models`;

    for (const [key, model] of Object.entries(MODELS)) {
      const expectedBytes =
        "expectedBytes" in model ? model.expectedBytes : undefined;
      // Chat/embedding initialization in this provider uses only the main GGUF path.
      results[key] = await ModelDownloader.isUsableModelFile(
        `${modelDir}/${model.filename}`,
        expectedBytes
      );
    }

    setState((prev) => ({
      ...prev,
      downloadedModels: results,
      hasCheckedLocalModels: true,
    }));
  }, []);

  useEffect(() => {
    checkLocalModels();
  }, [checkLocalModels]);

  // -----------------------------
  // Release functions
  // -----------------------------

  const releaseChat = useCallback(async () => {
    const context = getChatRuntime();
    const modelId = getChatRuntimeModelId();
    if (context) {
      await context.release();
      logAiEvent("llamaChat", "unloaded", modelId);
    }
    setChatRuntime(null);

    setState((prev) => ({
      ...prev,
      chatContext: null,
      currentChatModelId: null,
    }));
  }, []);

  const releaseEmbedding = useCallback(async () => {
    const context = getEmbeddingRuntime();
    const modelId = getEmbeddingRuntimeModelId();
    if (context) {
      await context.release();
      logAiEvent("embeddings", "unloaded", modelId);
    }
    setEmbeddingRuntime(null);

    setState((prev) => ({
      ...prev,
      embeddingContext: null,
      currentEmbeddingModelId: null,
    }));
  }, []);

  const releaseFunction = useCallback(async () => {
    const context = getFunctionRuntime();
    const modelId = getFunctionRuntimeModelId();
    if (context) {
      await context.release();
      logAiEvent("llamaFunction", "unloaded", modelId);
    }
    setFunctionRuntime(null);

    setState((prev) => ({
      ...prev,
      functionContext: null,
      currentFunctionModelId: null,
    }));
  }, []);

  const releaseDecision = useCallback(async () => {
    const context = getDecisionRuntime();
    const modelId = getDecisionRuntimeModelId();
    if (context) {
      await context.release();
      logAiEvent("llamaDecision", "unloaded", modelId);
    }
    setDecisionRuntime({ context: null, modelId: null });

    setState((prev) => ({
      ...prev,
      decisionContext: null,
      currentDecisionModelId: null,
    }));
  }, []);

  const releaseAll = useCallback(async () => {
    await releaseChat();
    await releaseEmbedding();
    await releaseFunction();
    await releaseDecision();
  }, [releaseChat, releaseEmbedding, releaseFunction, releaseDecision]);

  const downloadModel = useCallback(
    async (modelKey: string) => {
      const config = MODELS[modelKey as keyof typeof MODELS];
      if (!config) return;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          activeDownloadModelId: modelKey,
        }));

        await downloader.downloadModel(
          config.repo,
          config.filename,
          (p) => {
            setState((prev) => ({
              ...prev,
              downloadProgress: {
                ...prev.downloadProgress,
                [modelKey]: p.percentage,
              },
            }));
          },
          "expectedBytes" in config ? config.expectedBytes : undefined
        );

        await checkLocalModels();
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
        throw error;
      } finally {
        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
      }
    },
    [downloader, checkLocalModels]
  );

  // -----------------------------
  // Initialize Embedding Model
  // -----------------------------

  const initializeEmbeddingModel = useCallback(
    async (modelKey: string) => {
      const config = MODELS[modelKey as keyof typeof MODELS];
      if (!config) return;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          activeDownloadModelId: modelKey,
        }));

        const modelPath = await downloader.downloadModel(
          config.repo,
          config.filename,
          (p) => {
            setState((prev) => ({
              ...prev,
              downloadProgress: {
                ...prev.downloadProgress,
                [modelKey]: p.percentage,
              },
            }));
          },
          "expectedBytes" in config ? config.expectedBytes : undefined
        );

        await checkLocalModels();

        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
          isInitializingEmbedding: true,
        }));

        const existingEmbedding = getEmbeddingRuntime();
        if (existingEmbedding) {
          await existingEmbedding.release();
          setEmbeddingRuntime(null);
        }

        logAiEvent("embeddings", "loading", modelKey);
        const context = await initLlama({
          model: modelPath,
          embedding: true,
          n_ctx: 512, // small context is fine
          n_gpu_layers: 99,
          use_mlock: true,
        });

        setEmbeddingRuntime(context, modelKey);
        logAiEvent("embeddings", "loaded", modelKey);
        setState((prev) => ({
          ...prev,
          embeddingContext: context,
          currentEmbeddingModelId: modelKey,
          isInitializingEmbedding: false,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isInitializingEmbedding: false,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
        throw error;
      }
    },
    [state.embeddingContext, downloader, checkLocalModels]
  );

  // -----------------------------
  // Initialize Chat Model
  // -----------------------------

  const initializeChatModel = useCallback(
    async (modelKey: string) => {
      const config = MODELS[modelKey as keyof typeof MODELS];
      if (!config) return;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          activeDownloadModelId: modelKey,
        }));

        const modelPath = await downloader.downloadModel(
          config.repo,
          config.filename,
          (p) => {
            setState((prev) => ({
              ...prev,
              downloadProgress: {
                ...prev.downloadProgress,
                [modelKey]: p.percentage,
              },
            }));
          },
          "expectedBytes" in config ? config.expectedBytes : undefined
        );

        await checkLocalModels();

        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
          isInitializingChat: true,
        }));

        const existingChat = getChatRuntime();
        if (existingChat) {
          await existingChat.release();
          setChatRuntime(null);
        }

        logAiEvent("llamaChat", "loading", modelKey);
        const context = await initLlama({
          model: modelPath,
          n_ctx: 4096,
          n_gpu_layers: 99,
          use_mlock: true,
        });

        setChatRuntime(context, modelKey);
        logAiEvent("llamaChat", "loaded", modelKey);
        setState((prev) => ({
          ...prev,
          chatContext: context,
          currentChatModelId: modelKey,
          isInitializingChat: false,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isInitializingChat: false,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
        throw error;
      }
    },
    [state.chatContext, downloader, checkLocalModels]
  );

  // -----------------------------
  // Initialize Function Model
  // -----------------------------

  const initializeFunctionModel = useCallback(
    async (modelKey: string) => {
      const config = MODELS[modelKey as keyof typeof MODELS];
      if (!config) return;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          activeDownloadModelId: modelKey,
        }));

        const modelPath = await downloader.downloadModel(
          config.repo,
          config.filename,
          (p) => {
            setState((prev) => ({
              ...prev,
              downloadProgress: {
                ...prev.downloadProgress,
                [modelKey]: p.percentage,
              },
            }));
          },
          "expectedBytes" in config ? config.expectedBytes : undefined
        );

        await checkLocalModels();

        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
          isInitializingFunction: true,
        }));

        const existingFunction = getFunctionRuntime();
        if (existingFunction) {
          await existingFunction.release();
          setFunctionRuntime(null);
        }

        logAiEvent("llamaFunction", "loading", modelKey);
        const context = await initLlama({
          model: modelPath,
          n_ctx: 2048,
          n_gpu_layers: 99,
          use_mlock: true,
        });

        setFunctionRuntime(context, modelKey);
        logAiEvent("llamaFunction", "loaded", modelKey);
        setState((prev) => ({
          ...prev,
          functionContext: context,
          currentFunctionModelId: modelKey,
          isInitializingFunction: false,
        }));
      } catch (error) {
        setState((prev) => ({
          ...prev,
          isInitializingFunction: false,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
        throw error;
      }
    },
    [state.functionContext, downloader, checkLocalModels]
  );

  // -----------------------------
  // Initialize Decision Model
  // -----------------------------

  const initializeDecisionModel = useCallback(
    async (modelKey: string) => {
      const config = MODELS[modelKey as keyof typeof MODELS];
      if (!config) return;

      try {
        setState((prev) => ({
          ...prev,
          isDownloading: true,
          activeDownloadModelId: modelKey,
        }));

        const expectedBytes =
          "expectedBytes" in config ? config.expectedBytes : undefined;
        const modelPath = await downloader.downloadModel(
          config.repo,
          config.filename,
          (p) => {
            setState((prev) => ({
              ...prev,
              downloadProgress: {
                ...prev.downloadProgress,
                [modelKey]: p.percentage,
              },
            }));
          },
          expectedBytes
        );

        await checkLocalModels();

        setState((prev) => ({
          ...prev,
          isDownloading: false,
          activeDownloadModelId: null,
          isInitializingDecision: true,
        }));

        const existingDecision = getDecisionRuntime();
        if (existingDecision) {
          await existingDecision.release();
          setDecisionRuntime({ context: null, modelId: null });
        }

        // Julia-1 and Laya are native laya decision encoders. Do not set
        // embedding:true (that is only for rank_head / system_one models).
        // Load on CPU; Android GPU backends often cannot load this
        // architecture. n_ubatch must fit the whole decision prompt in one pass.
        logAiEvent("llamaDecision", "loading", modelKey);
        const context = await initLlama({
          model: modelPath,
          n_ctx: 2048,
          n_batch: 2048,
          n_ubatch: 2048,
          n_gpu_layers: 0,
          use_mlock: false,
          use_mmap: true,
        });

        const decision = context.model?.decision;
        if (decision?.type === "unknown") {
          await context.release();
          throw new Error(
            decision.error ?? "Model is not a usable decision model"
          );
        }

        setDecisionRuntime({ context, modelId: modelKey });
        logAiEvent("llamaDecision", "loaded", modelKey);
        setState((prev) => ({
          ...prev,
          decisionContext: context,
          currentDecisionModelId: modelKey,
          isInitializingDecision: false,
        }));
      } catch (error) {
        const modelDir = `${RNBlobUtil.fs.dirs.DocumentDir}/models`;
        const filePath = `${modelDir}/${config.filename}`;
        const expectedBytes =
          "expectedBytes" in config ? config.expectedBytes : undefined;
        if (
          !(await ModelDownloader.isUsableModelFile(filePath, expectedBytes))
        ) {
          await ModelDownloader.removeFile(filePath);
          await checkLocalModels();
        }
        setState((prev) => ({
          ...prev,
          isInitializingDecision: false,
          isDownloading: false,
          activeDownloadModelId: null,
        }));
        throw error;
      }
    },
    [state.decisionContext, downloader, checkLocalModels]
  );

  // -----------------------------
  // Delete model
  // -----------------------------

  const deleteModel = useCallback(
    async (modelKey: string) => {
      const model = MODELS[modelKey as keyof typeof MODELS];
      if (!model) return;

      if (state.currentChatModelId === modelKey) await releaseChat();
      if (state.currentEmbeddingModelId === modelKey) await releaseEmbedding();
      if (state.currentFunctionModelId === modelKey) await releaseFunction();
      if (state.currentDecisionModelId === modelKey) await releaseDecision();

      const modelDir = `${RNBlobUtil.fs.dirs.DocumentDir}/models`;
      const files = [
        ...ModelDownloader.generateSplitFilenames(model.filename),
        ...(model.mmproj ? [model.mmproj] : []),
      ];

      try {
        await Promise.all(
          files.map(async (file) => {
            const path = `${modelDir}/${file}`;
            if (await RNBlobUtil.fs.exists(path)) {
              await RNBlobUtil.fs.unlink(path);
            }
          })
        );

        await checkLocalModels();
      } catch (error) {
        console.warn(error);
        openModal({
          modalName: "DELETE_MODEL_ERROR",
          onConfirm: () => closeModal(),
        });
      }
    },
    [
      state.currentChatModelId,
      state.currentEmbeddingModelId,
      state.currentFunctionModelId,
      state.currentDecisionModelId,
      releaseChat,
      releaseEmbedding,
      releaseFunction,
      releaseDecision,
      checkLocalModels,
    ]
  );

  const value = useMemo(
    () => ({
      ...state,
      downloadModel,
      initializeChatModel,
      initializeEmbeddingModel,
      initializeFunctionModel,
      initializeDecisionModel,
      releaseChat,
      releaseEmbedding,
      releaseFunction,
      releaseDecision,
      releaseAll,
      checkLocalModels,
      deleteModel,
    }),
    [
      state,
      downloadModel,
      initializeChatModel,
      initializeEmbeddingModel,
      initializeFunctionModel,
      initializeDecisionModel,
      releaseChat,
      releaseEmbedding,
      releaseFunction,
      releaseDecision,
      releaseAll,
      checkLocalModels,
      deleteModel,
    ]
  );

  return (
    <LlamaContextInstance.Provider value={value}>
      {children}
    </LlamaContextInstance.Provider>
  );
};
