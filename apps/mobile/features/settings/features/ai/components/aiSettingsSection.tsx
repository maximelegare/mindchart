import React, { useCallback, useMemo } from "react";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useModal } from "@/components/ui/modal/modal";
import { WhisperSettingsContent } from "../whisper/whisperSettingsContent";
import { LlamaChatSettingsContent } from "../llamaChat/llamaChatSettingsContent";
import { LlamaEmbeddingsSettingsContent } from "../llamaEmbeddingsSettings/llamaEmbeddingsSettingsContent";
import { LlamaDecisionSettingsContent } from "../llamaDecisionSettings/llamaDecisionSettingsContent";
import { AiProvidersSettingsContent } from "../aiProvidersSettings/aiProvidersSettingsContent";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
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

export function AiSettingsSection() {
  const { aiProviders, setAIProviders, setLlamaDecisionModel, aiInitModes } =
    useAISettingsPreferences();
  const { openModal, closeModal } = useModal();

  const whisper = useWhisper();
  const llamaChat = useLlamaChat();
  const llamaEmbeddings = useLlamaEmbeddings();
  const llamaDecision = useLlamaDecision();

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
        await whisper.initializeModel(modelId);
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
        await llamaChat.initializeChatModel(modelKey);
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

  const handleEmbeddingsInitialize = useCallback(
    async (modelKey: keyof typeof EMBEDDINGS_MODELS) => {
      if (
        llamaEmbeddings.isDownloading ||
        llamaEmbeddings.isInitializingEmbedding
      )
        return;
      try {
        await llamaEmbeddings.initializeEmbeddingModel(modelKey);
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
        await llamaDecision.initializeDecisionModel(modelKey);
        setLlamaDecisionModel(modelKey);
      } catch {
        openModal({
          modalName: "INITIALIZE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaDecision, setLlamaDecisionModel, openModal, closeModal]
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
  const embeddingsDownloaded = hasDownloadedModel(
    llamaEmbeddings.downloadedModels
  );
  const whisperStatus = engineRowStatus(whisperDownloaded, aiInitModes.whisper);
  const chatStatus = engineRowStatus(chatDownloaded, aiInitModes.llamaChat);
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
          WHISPER_MODELS.find((m) => m.id === whisper.currentModelId)?.label ??
          formatModelLabel(whisper.currentModelId)
        }
        status={whisperStatus.status}
        statusTone={whisperStatus.statusTone}
        sheetTitle={settingsAiWhisperEngineLabel()}
      >
        <WhisperSettingsContent
          currentModelId={whisper.currentModelId}
          isDownloading={whisper.isDownloading}
          isInitializing={whisper.isInitializing}
          downloadProgress={whisper.downloadProgress}
          modelFiles={whisper.modelFiles}
          onInitialize={handleWhisperInitialize}
          onRelease={whisper.releaseAll}
          onDelete={handleWhisperDelete}
        />
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiLlamaChatEngineLabel()}
        subtitle={
          (llamaChat.currentModelId &&
            CHAT_MODELS[llamaChat.currentModelId as keyof typeof CHAT_MODELS]
              ?.name) ||
          formatModelLabel(llamaChat.currentModelId)
        }
        status={chatStatus.status}
        statusTone={chatStatus.statusTone}
        sheetTitle={settingsAiLlamaChatEngineLabel()}
      >
        <LlamaChatSettingsContent
          currentModelId={llamaChat.currentModelId}
          isDownloading={llamaChat.isDownloading}
          activeDownloadModelId={llamaChat.activeDownloadModelId}
          isInitializingChat={llamaChat.isInitializingChat}
          downloadProgress={llamaChat.downloadProgress}
          downloadedModels={llamaChat.downloadedModels}
          onInitialize={handleChatInitialize}
          onRelease={llamaChat.releaseChat}
          onDelete={handleChatDelete}
        />
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiDecisionEngineLabel()}
        subtitle={
          (llamaDecision.currentModelId &&
            DECISION_MODELS[
              llamaDecision.currentModelId as keyof typeof DECISION_MODELS
            ]?.name) ||
          formatModelLabel(llamaDecision.currentModelId)
        }
        status={decisionStatus.status}
        statusTone={decisionStatus.statusTone}
        sheetTitle={settingsAiDecisionEngineLabel()}
      >
        <LlamaDecisionSettingsContent
          currentModelId={llamaDecision.currentModelId}
          isDownloading={llamaDecision.isDownloading}
          activeDownloadModelId={llamaDecision.activeDownloadModelId}
          isInitializingDecision={llamaDecision.isInitializingDecision}
          downloadProgress={llamaDecision.downloadProgress}
          downloadedModels={llamaDecision.downloadedModels}
          onInitialize={handleDecisionInitialize}
          onRelease={llamaDecision.releaseDecision}
          onDelete={handleDecisionDelete}
        />
      </SettingsSheetRow>

      <SettingsSheetRow
        label={settingsAiEmbeddingsEngineLabel()}
        subtitle={
          (llamaEmbeddings.currentModelId &&
            EMBEDDINGS_MODELS[
              llamaEmbeddings.currentModelId as keyof typeof EMBEDDINGS_MODELS
            ]?.name) ||
          formatModelLabel(llamaEmbeddings.currentModelId)
        }
        status={embeddingsStatus.status}
        statusTone={embeddingsStatus.statusTone}
        sheetTitle={settingsAiEmbeddingsEngineLabel()}
        borderBottom={false}
      >
        <LlamaEmbeddingsSettingsContent
          currentModelId={llamaEmbeddings.currentModelId}
          isDownloading={llamaEmbeddings.isDownloading}
          activeDownloadModelId={llamaEmbeddings.activeDownloadModelId}
          isInitializingEmbedding={llamaEmbeddings.isInitializingEmbedding}
          downloadProgress={llamaEmbeddings.downloadProgress}
          downloadedModels={llamaEmbeddings.downloadedModels}
          onInitialize={handleEmbeddingsInitialize}
          onRelease={llamaEmbeddings.releaseEmbedding}
          onDelete={handleEmbeddingsDelete}
        />
      </SettingsSheetRow>
    </SettingsSection>
  );
}
