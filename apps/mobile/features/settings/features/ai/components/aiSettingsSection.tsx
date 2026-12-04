import React, { useCallback, useMemo } from "react";
import { useEnsureDownloadedDefault } from "@/features/settings/features/ai/hooks/useEnsureDownloadedDefault";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaFunction } from "@/features/llama/hooks/useLlamaFunction";
import { useModal } from "@/components/ui/modal/modal";
import { WhisperSettingsContent } from "../whisper/whisperSettingsContent";
import { LlamaChatSettingsContent } from "../llamaChat/llamaChatSettingsContent";
import { LlamaEmbeddingsSettingsContent } from "../llamaEmbeddingsSettings/llamaEmbeddingsSettingsContent";
import { LlamaDecisionSettingsContent } from "../llamaDecisionSettings/llamaDecisionSettingsContent";
import { LlamaFunctionSettingsContent } from "../llamaFunctionSettings/llamaFunctionSettingsContent";
import { AiProvidersSettingsContent } from "../aiProvidersSettings/aiProvidersSettingsContent";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import {
  settingsAiDownloadRequired,
  settingsAiInitModeLabel,
  type AiInitMode,
} from "@/features/aiManager";
import {
  SettingsAiSectionTitle,
  settingsAiDecisionEngineLabel,
  settingsAiEmbeddingsEngineLabel,
  settingsAiLlamaChatEngineLabel,
  settingsAiLlamaFunctionEngineLabel,
  settingsAiNoModel,
  settingsAiOptional,
  settingsAiProviderCloud,
  settingsAiProviderLocal,
  settingsAiProviderMixed,
  settingsAiProvidersLabel,
  settingsAiWhisperEngineLabel,
} from "@/features/settings/features/ai/labels/settingsAiLabels";

function hasDownloadedModel(files: Record<string, unknown>) {
  return Object.values(files).some(Boolean);
}

function engineRowStatus(
  downloaded: boolean,
  mode: AiInitMode,
  optional = false
) {
  if (!downloaded) {
    if (optional) {
      return {
        status: settingsAiOptional(),
        statusTone: "default" as const,
      };
    }
    return {
      status: settingsAiDownloadRequired(),
      statusTone: "warning" as const,
    };
  }
  return {
    status: settingsAiInitModeLabel(mode),
    statusTone: (mode === "disabled" ? "warning" : "success") as
      | "warning"
      | "success",
  };
}

function formatModelLabel(modelId: string | null | undefined) {
  if (!modelId) return settingsAiNoModel();
  return modelId.replace(/_/g, " ");
}

const WHISPER_MODEL_IDS = WHISPER_MODELS.map((model) => model.id);
const CHAT_MODEL_IDS = Object.keys(CHAT_MODELS) as Array<
  keyof typeof CHAT_MODELS
>;
const DECISION_MODEL_IDS = Object.keys(DECISION_MODELS) as Array<
  keyof typeof DECISION_MODELS
>;
const FUNCTION_MODEL_IDS = Object.keys(FUNCTION_MODELS) as Array<
  keyof typeof FUNCTION_MODELS
>;
const EMBEDDINGS_MODEL_IDS = Object.keys(EMBEDDINGS_MODELS) as Array<
  keyof typeof EMBEDDINGS_MODELS
>;

export function AiSettingsSection() {
  const {
    aiProviders,
    setAIProviders,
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
  const { openModal, closeModal } = useModal();

  const whisper = useWhisper();
  const llamaChat = useLlamaChat();
  const llamaEmbeddings = useLlamaEmbeddings();
  const llamaDecision = useLlamaDecision();
  const llamaFunctionEngine = useLlamaFunction();

  useEnsureDownloadedDefault(
    WHISPER_MODEL_IDS,
    whisper.modelFiles,
    defaultWhisperId,
    setWhisperModel
  );
  useEnsureDownloadedDefault(
    CHAT_MODEL_IDS,
    llamaChat.downloadedModels,
    defaultChatId,
    setLlamaChatModel
  );
  useEnsureDownloadedDefault(
    DECISION_MODEL_IDS,
    llamaDecision.downloadedModels,
    defaultDecisionId,
    setLlamaDecisionModel
  );
  useEnsureDownloadedDefault(
    FUNCTION_MODEL_IDS,
    llamaFunctionEngine.downloadedModels,
    defaultFunctionId,
    setLlamaFunctionModel
  );
  useEnsureDownloadedDefault(
    EMBEDDINGS_MODEL_IDS,
    llamaEmbeddings.downloadedModels,
    defaultEmbeddingsId,
    setLlamaEmbeddingsModel
  );

  const providersValue = useMemo(() => {
    const values = Object.values(aiProviders);
    const allLocal = values.every((v) => v === "local");
    if (allLocal) return settingsAiProviderLocal();
    const allCloud = values.every((v) => v === "cloud");
    if (allCloud) return settingsAiProviderCloud();
    return settingsAiProviderMixed();
  }, [aiProviders]);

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

  const whisperDownloaded = hasDownloadedModel(whisper.modelFiles);
  const chatDownloaded = hasDownloadedModel(llamaChat.downloadedModels);
  const decisionDownloaded = hasDownloadedModel(llamaDecision.downloadedModels);
  const functionDownloaded = hasDownloadedModel(
    llamaFunctionEngine.downloadedModels
  );
  const embeddingsDownloaded = hasDownloadedModel(
    llamaEmbeddings.downloadedModels
  );
  const whisperStatus = engineRowStatus(whisperDownloaded, aiInitModes.whisper);
  const chatStatus = engineRowStatus(chatDownloaded, aiInitModes.llamaChat);
  const functionStatus = engineRowStatus(
    functionDownloaded,
    aiInitModes.llamaFunction
  );
  const decisionStatus = engineRowStatus(
    decisionDownloaded,
    aiInitModes.llamaDecision
  );
  const embeddingsStatus = engineRowStatus(
    embeddingsDownloaded,
    aiInitModes.embeddings,
    true
  );

  return (
    <SettingsSection title={<SettingsAiSectionTitle />} icon="brain">
      <SettingsSheetRow
        label={settingsAiProvidersLabel()}
        value={providersValue}
        sheetTitle={settingsAiProvidersLabel()}
      >
        <AiProvidersSettingsContent
          aiProviders={aiProviders}
          onChangeProviders={setAIProviders}
        />
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiWhisperEngineLabel()}
        subtitle={
          WHISPER_MODELS.find((m) => m.id === defaultWhisperId)?.label ??
          formatModelLabel(defaultWhisperId)
        }
        subtitleLoaded={whisper.currentModelId === defaultWhisperId}
        status={whisperStatus.status}
        statusTone={whisperStatus.statusTone}
        sheetTitle={settingsAiWhisperEngineLabel()}
      >
        <WhisperSettingsContent
          currentModelId={whisper.currentModelId}
          defaultModelId={defaultWhisperId}
          defaultModelLabel={
            WHISPER_MODELS.find((m) => m.id === defaultWhisperId)?.label ??
            formatModelLabel(defaultWhisperId)
          }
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiLlamaChatEngineLabel()}
        subtitle={
          CHAT_MODELS[defaultChatId]?.name || formatModelLabel(defaultChatId)
        }
        subtitleLoaded={llamaChat.currentModelId === defaultChatId}
        status={chatStatus.status}
        statusTone={chatStatus.statusTone}
        sheetTitle={settingsAiLlamaChatEngineLabel()}
      >
        <LlamaChatSettingsContent
          currentModelId={llamaChat.currentModelId}
          defaultModelId={defaultChatId}
          defaultModelLabel={
            CHAT_MODELS[defaultChatId]?.name || formatModelLabel(defaultChatId)
          }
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiLlamaFunctionEngineLabel()}
        subtitle={
          FUNCTION_MODELS[defaultFunctionId]?.name ||
          formatModelLabel(defaultFunctionId)
        }
        subtitleLoaded={
          llamaFunctionEngine.currentModelId === defaultFunctionId
        }
        status={functionStatus.status}
        statusTone={functionStatus.statusTone}
        sheetTitle={settingsAiLlamaFunctionEngineLabel()}
      >
        <LlamaFunctionSettingsContent
          currentModelId={llamaFunctionEngine.currentModelId}
          defaultModelId={defaultFunctionId}
          defaultModelLabel={
            FUNCTION_MODELS[defaultFunctionId]?.name ||
            formatModelLabel(defaultFunctionId)
          }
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiDecisionEngineLabel()}
        subtitle={
          DECISION_MODELS[defaultDecisionId]?.name ||
          formatModelLabel(defaultDecisionId)
        }
        subtitleLoaded={llamaDecision.currentModelId === defaultDecisionId}
        status={decisionStatus.status}
        statusTone={decisionStatus.statusTone}
        sheetTitle={settingsAiDecisionEngineLabel()}
      >
        <LlamaDecisionSettingsContent
          currentModelId={llamaDecision.currentModelId}
          defaultModelId={defaultDecisionId}
          defaultModelLabel={
            DECISION_MODELS[defaultDecisionId]?.name ||
            formatModelLabel(defaultDecisionId)
          }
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiEmbeddingsEngineLabel()}
        subtitle={
          EMBEDDINGS_MODELS[defaultEmbeddingsId]?.name ||
          formatModelLabel(defaultEmbeddingsId)
        }
        subtitleLoaded={llamaEmbeddings.currentModelId === defaultEmbeddingsId}
        status={embeddingsStatus.status}
        statusTone={embeddingsStatus.statusTone}
        sheetTitle={settingsAiEmbeddingsEngineLabel()}
        borderBottom={false}
      >
        <LlamaEmbeddingsSettingsContent
          currentModelId={llamaEmbeddings.currentModelId}
          defaultModelId={defaultEmbeddingsId}
          defaultModelLabel={
            EMBEDDINGS_MODELS[defaultEmbeddingsId]?.name ||
            formatModelLabel(defaultEmbeddingsId)
          }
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
      </SettingsSheetRow>
    </SettingsSection>
  );
}
