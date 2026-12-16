import React, { useCallback } from "react";
import { useModal } from "@/components/ui/modal/modal";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaFunction } from "@/features/llama/hooks/useLlamaFunction";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { WhisperSettingsContent } from "@/features/settings/features/ai/whisper/whisperSettingsContent";
import { LlamaChatSettingsContent } from "@/features/settings/features/ai/llamaChat/llamaChatSettingsContent";
import { LlamaDecisionSettingsContent } from "@/features/settings/features/ai/llamaDecisionSettings/llamaDecisionSettingsContent";
import { LlamaFunctionSettingsContent } from "@/features/settings/features/ai/llamaFunctionSettings/llamaFunctionSettingsContent";
import { LlamaEmbeddingsSettingsContent } from "@/features/settings/features/ai/llamaEmbeddingsSettings/llamaEmbeddingsSettingsContent";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import {
  hasDownloadedEngineModel,
  settingsAiEngineRowStatus,
  useCanUseAiEngine,
  type AiEngineStatusTone,
} from "@/features/aiManager";
import { settingsAiNoModel } from "@/features/settings/features/ai/labels/settingsAiLabels";

function formatModelLabel(modelId: string | null | undefined) {
  if (!modelId) return settingsAiNoModel();
  return modelId.replace(/_/g, " ");
}

export type AskAiEngineSheet = {
  modelLabel: React.ReactNode;
  subtitleLoaded: boolean;
  downloaded: boolean;
  ready: boolean;
  status: React.ReactNode;
  statusTone: AiEngineStatusTone;
  content: React.ReactNode;
};

export type AskAiEngineSheets = {
  chat: AskAiEngineSheet;
  decision: AskAiEngineSheet;
  embeddings: AskAiEngineSheet;
  tools: AskAiEngineSheet;
  whisper: AskAiEngineSheet;
};

/** Call from the non-portaled parent so llama/whisper hooks stay inside their providers. */
export function useAskAiEngineSheets(): AskAiEngineSheets {
  const { openModal, closeModal } = useModal();
  const {
    whisper: defaultWhisperId,
    llamaChat: defaultChatId,
    llamaDecision: defaultDecisionId,
    llamaEmbeddings: defaultEmbeddingsId,
    llamaFunction: defaultFunctionId,
    setWhisperModel,
    setLlamaChatModel,
    setLlamaDecisionModel,
    setLlamaEmbeddingsModel,
    setLlamaFunctionModel,
    aiInitModes,
  } = useAISettingsPreferences();

  const whisper = useWhisper();
  const llamaChat = useLlamaChat();
  const llamaDecision = useLlamaDecision();
  const llamaFunctionEngine = useLlamaFunction();
  const llamaEmbeddings = useLlamaEmbeddings();
  const chatReady = useCanUseAiEngine("llamaChat");
  const decisionReady = useCanUseAiEngine("llamaDecision");
  const embeddingsReady = useCanUseAiEngine("embeddings");
  const toolsReady = useCanUseAiEngine("llamaFunction");
  const whisperReady = useCanUseAiEngine("whisper");

  const handleWhisperInitialize = useCallback(
    async (modelId: string) => {
      if (whisper.isDownloading || whisper.isInitializing) return;
      try {
        if (whisper.modelFiles[modelId]) {
          await whisper.initializeModel(modelId);
        } else {
          await whisper.downloadModel(modelId);
        }
      } catch {
        openModal({
          modalName: "INITIALIZE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [whisper, openModal, closeModal]
  );

  const handleWhisperDelete = useCallback(
    (modelId: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          whisper.deleteModel(modelId);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [whisper, openModal, closeModal]
  );

  const handleChatInitialize = useCallback(
    async (modelKey: string) => {
      if (llamaChat.isDownloading || llamaChat.isInitializingChat) return;
      try {
        if (llamaChat.downloadedModels[modelKey]) {
          await llamaChat.initializeChatModel(modelKey);
        } else {
          await llamaChat.downloadModel(modelKey);
        }
      } catch {
        openModal({
          modalName: "DELETE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaChat, openModal, closeModal]
  );

  const handleChatDelete = useCallback(
    (modelKey: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          llamaChat.deleteModel(modelKey);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [llamaChat, openModal, closeModal]
  );

  const handleFunctionInitialize = useCallback(
    async (modelKey: keyof typeof FUNCTION_MODELS) => {
      if (
        llamaFunctionEngine.isDownloading ||
        llamaFunctionEngine.isInitializingFunction
      )
        return;
      try {
        if (llamaFunctionEngine.downloadedModels[modelKey]) {
          await llamaFunctionEngine.initializeFunctionModel(modelKey);
        } else {
          await llamaFunctionEngine.downloadModel(modelKey);
        }
      } catch {
        openModal({
          modalName: "DELETE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaFunctionEngine, openModal, closeModal]
  );

  const handleFunctionDelete = useCallback(
    (modelKey: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          llamaFunctionEngine.deleteModel(modelKey);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [llamaFunctionEngine, openModal, closeModal]
  );

  const handleEmbeddingsInitialize = useCallback(
    async (modelKey: keyof typeof EMBEDDINGS_MODELS) => {
      if (
        llamaEmbeddings.isDownloading ||
        llamaEmbeddings.isInitializingEmbedding
      )
        return;
      try {
        if (llamaEmbeddings.downloadedModels[modelKey]) {
          await llamaEmbeddings.initializeEmbeddingModel(modelKey);
        } else {
          await llamaEmbeddings.downloadModel(modelKey);
        }
      } catch {
        openModal({
          modalName: "DELETE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaEmbeddings, openModal, closeModal]
  );

  const handleEmbeddingsDelete = useCallback(
    (modelKey: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          llamaEmbeddings.deleteModel(modelKey);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [llamaEmbeddings, openModal, closeModal]
  );

  const handleDecisionInitialize = useCallback(
    async (modelKey: keyof typeof DECISION_MODELS) => {
      if (llamaDecision.isDownloading || llamaDecision.isInitializingDecision)
        return;
      try {
        if (llamaDecision.downloadedModels[modelKey]) {
          await llamaDecision.initializeDecisionModel(modelKey);
        } else {
          await llamaDecision.downloadModel(modelKey);
        }
      } catch {
        openModal({
          modalName: "INITIALIZE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaDecision, openModal, closeModal]
  );

  const handleDecisionDelete = useCallback(
    (modelKey: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          llamaDecision.deleteModel(modelKey);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [llamaDecision, openModal, closeModal]
  );

  const chatDownloaded = hasDownloadedEngineModel(
    llamaChat.downloadedModels,
    Object.keys(CHAT_MODELS)
  );
  const decisionDownloaded = hasDownloadedEngineModel(
    llamaDecision.downloadedModels,
    Object.keys(DECISION_MODELS)
  );
  const embeddingsDownloaded = hasDownloadedEngineModel(
    llamaEmbeddings.downloadedModels,
    Object.keys(EMBEDDINGS_MODELS)
  );
  const functionDownloaded = hasDownloadedEngineModel(
    llamaFunctionEngine.downloadedModels,
    Object.keys(FUNCTION_MODELS)
  );
  const whisperDownloaded = hasDownloadedEngineModel(
    whisper.modelFiles,
    WHISPER_MODELS.map((model) => model.id)
  );
  const chatStatus = settingsAiEngineRowStatus(
    chatDownloaded,
    aiInitModes.llamaChat
  );
  const decisionStatus = settingsAiEngineRowStatus(
    decisionDownloaded,
    aiInitModes.llamaDecision
  );
  const embeddingsStatus = settingsAiEngineRowStatus(
    embeddingsDownloaded,
    aiInitModes.embeddings
  );
  const functionStatus = settingsAiEngineRowStatus(
    functionDownloaded,
    aiInitModes.llamaFunction
  );
  const whisperStatus = settingsAiEngineRowStatus(
    whisperDownloaded,
    aiInitModes.whisper
  );

  const defaultChatLabel =
    CHAT_MODELS[defaultChatId]?.name || formatModelLabel(defaultChatId);
  const defaultDecisionLabel =
    DECISION_MODELS[defaultDecisionId]?.name ||
    formatModelLabel(defaultDecisionId);
  const defaultEmbeddingsLabel =
    EMBEDDINGS_MODELS[defaultEmbeddingsId]?.name ||
    formatModelLabel(defaultEmbeddingsId);
  const defaultFunctionLabel =
    FUNCTION_MODELS[defaultFunctionId]?.name ||
    formatModelLabel(defaultFunctionId);
  const defaultWhisperLabel =
    WHISPER_MODELS.find((model) => model.id === defaultWhisperId)?.label ??
    formatModelLabel(defaultWhisperId);

  return {
    chat: {
      modelLabel: defaultChatLabel,
      subtitleLoaded: llamaChat.currentModelId === defaultChatId,
      downloaded: chatDownloaded,
      ready: chatReady,
      status: chatStatus.status,
      statusTone: chatStatus.statusTone,
      content: (
        <LlamaChatSettingsContent
          currentModelId={llamaChat.currentModelId}
          defaultModelId={defaultChatId}
          defaultModelLabel={defaultChatLabel}
          isDownloading={llamaChat.isDownloading}
          activeDownloadModelId={llamaChat.activeDownloadModelId}
          isInitializingChat={llamaChat.isInitializingChat}
          downloadProgress={llamaChat.downloadProgress}
          downloadedModels={llamaChat.downloadedModels}
          onInitialize={handleChatInitialize}
          onSetDefault={(modelKey) => {
            if (!llamaChat.downloadedModels[modelKey]) return;
            setLlamaChatModel(modelKey as keyof typeof CHAT_MODELS);
          }}
          onRelease={llamaChat.releaseChat}
          onDelete={handleChatDelete}
        />
      ),
    },
    decision: {
      modelLabel: defaultDecisionLabel,
      subtitleLoaded: llamaDecision.currentModelId === defaultDecisionId,
      downloaded: decisionDownloaded,
      ready: decisionReady,
      status: decisionStatus.status,
      statusTone: decisionStatus.statusTone,
      content: (
        <LlamaDecisionSettingsContent
          currentModelId={llamaDecision.currentModelId}
          defaultModelId={defaultDecisionId}
          defaultModelLabel={defaultDecisionLabel}
          isDownloading={llamaDecision.isDownloading}
          activeDownloadModelId={llamaDecision.activeDownloadModelId}
          isInitializingDecision={llamaDecision.isInitializingDecision}
          downloadProgress={llamaDecision.downloadProgress}
          downloadedModels={llamaDecision.downloadedModels}
          onInitialize={handleDecisionInitialize}
          onSetDefault={(modelKey) => {
            if (!llamaDecision.downloadedModels[modelKey]) return;
            setLlamaDecisionModel(modelKey);
          }}
          onRelease={llamaDecision.releaseDecision}
          onDelete={handleDecisionDelete}
        />
      ),
    },
    embeddings: {
      modelLabel: defaultEmbeddingsLabel,
      subtitleLoaded: llamaEmbeddings.currentModelId === defaultEmbeddingsId,
      downloaded: embeddingsDownloaded,
      ready: embeddingsReady,
      status: embeddingsStatus.status,
      statusTone: embeddingsStatus.statusTone,
      content: (
        <LlamaEmbeddingsSettingsContent
          currentModelId={llamaEmbeddings.currentModelId}
          defaultModelId={defaultEmbeddingsId}
          defaultModelLabel={defaultEmbeddingsLabel}
          isDownloading={llamaEmbeddings.isDownloading}
          activeDownloadModelId={llamaEmbeddings.activeDownloadModelId}
          isInitializingEmbedding={llamaEmbeddings.isInitializingEmbedding}
          downloadProgress={llamaEmbeddings.downloadProgress}
          downloadedModels={llamaEmbeddings.downloadedModels}
          onInitialize={handleEmbeddingsInitialize}
          onSetDefault={(modelKey) => {
            if (!llamaEmbeddings.downloadedModels[modelKey]) return;
            setLlamaEmbeddingsModel(modelKey);
          }}
          onRelease={llamaEmbeddings.releaseEmbedding}
          onDelete={handleEmbeddingsDelete}
        />
      ),
    },
    tools: {
      modelLabel: defaultFunctionLabel,
      subtitleLoaded: llamaFunctionEngine.currentModelId === defaultFunctionId,
      downloaded: functionDownloaded,
      ready: toolsReady,
      status: functionStatus.status,
      statusTone: functionStatus.statusTone,
      content: (
        <LlamaFunctionSettingsContent
          currentModelId={llamaFunctionEngine.currentModelId}
          defaultModelId={defaultFunctionId}
          defaultModelLabel={defaultFunctionLabel}
          isDownloading={llamaFunctionEngine.isDownloading}
          activeDownloadModelId={llamaFunctionEngine.activeDownloadModelId}
          isInitializingFunction={llamaFunctionEngine.isInitializingFunction}
          downloadProgress={llamaFunctionEngine.downloadProgress}
          downloadedModels={llamaFunctionEngine.downloadedModels}
          onInitialize={handleFunctionInitialize}
          onSetDefault={(modelKey) => {
            if (!llamaFunctionEngine.downloadedModels[modelKey]) return;
            setLlamaFunctionModel(modelKey);
          }}
          onRelease={llamaFunctionEngine.releaseFunction}
          onDelete={handleFunctionDelete}
        />
      ),
    },
    whisper: {
      modelLabel: defaultWhisperLabel,
      subtitleLoaded: whisper.currentModelId === defaultWhisperId,
      downloaded: whisperDownloaded,
      ready: whisperReady,
      status: whisperStatus.status,
      statusTone: whisperStatus.statusTone,
      content: (
        <WhisperSettingsContent
          currentModelId={whisper.currentModelId}
          defaultModelId={defaultWhisperId}
          defaultModelLabel={defaultWhisperLabel}
          isDownloading={whisper.isDownloading}
          isInitializing={whisper.isInitializing}
          downloadProgress={whisper.downloadProgress}
          modelFiles={whisper.modelFiles}
          onInitialize={handleWhisperInitialize}
          onSetDefault={(modelId) => {
            if (!whisper.modelFiles[modelId]) return;
            setWhisperModel(modelId);
          }}
          onRelease={whisper.releaseAll}
          onDelete={handleWhisperDelete}
        />
      ),
    },
  };
}
