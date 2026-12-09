import React, { useCallback } from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { useModal } from "@/components/ui/modal/modal";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useWhisper } from "@/features/whisper/hooks/useWhisperModels";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaFunction } from "@/features/llama/hooks/useLlamaFunction";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { WhisperSettingsContent } from "@/features/settings/features/ai/whisper/whisperSettingsContent";
import { LlamaDecisionSettingsContent } from "@/features/settings/features/ai/llamaDecisionSettings/llamaDecisionSettingsContent";
import { LlamaFunctionSettingsContent } from "@/features/settings/features/ai/llamaFunctionSettings/llamaFunctionSettingsContent";
import { LlamaEmbeddingsSettingsContent } from "@/features/settings/features/ai/llamaEmbeddingsSettings/llamaEmbeddingsSettingsContent";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { FUNCTION_MODELS } from "@/features/llama/data/models/function/functionModels";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import {
  hasDownloadedEngineModel,
  settingsAiEngineRowStatus,
} from "@/features/aiManager";
import { settingsAiNoModel } from "@/features/settings/features/ai/labels/settingsAiLabels";
import {
  askAiOtherModelDecisionLabel,
  askAiOtherModelEmbeddingsLabel,
  askAiOtherModelSpeechToTextLabel,
  askAiOtherModelToolsDispatcherLabel,
  askAiOtherModelsSectionLabel,
} from "../labels/askAiLabels";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";

function formatModelLabel(modelId: string | null | undefined) {
  if (!modelId) return settingsAiNoModel();
  return modelId.replace(/_/g, " ");
}

/** Call from the non-portaled parent so llama/whisper hooks stay inside their providers. */
export function useAskAiOtherModelsSection() {
  const { colorScheme } = useColorScheme();
  const { openModal, closeModal } = useModal();
  const {
    whisper: defaultWhisperId,
    llamaDecision: defaultDecisionId,
    llamaEmbeddings: defaultEmbeddingsId,
    llamaFunction: defaultFunctionId,
    setWhisperModel,
    setLlamaDecisionModel,
    setLlamaEmbeddingsModel,
    setLlamaFunctionModel,
    aiInitModes,
  } = useAISettingsPreferences();

  const whisper = useWhisper();
  const llamaDecision = useLlamaDecision();
  const llamaFunctionEngine = useLlamaFunction();
  const llamaEmbeddings = useLlamaEmbeddings();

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

  const whisperStatus = settingsAiEngineRowStatus(
    hasDownloadedEngineModel(
      whisper.modelFiles,
      WHISPER_MODELS.map((model) => model.id)
    ),
    aiInitModes.whisper
  );
  const functionStatus = settingsAiEngineRowStatus(
    hasDownloadedEngineModel(
      llamaFunctionEngine.downloadedModels,
      Object.keys(FUNCTION_MODELS)
    ),
    aiInitModes.llamaFunction
  );
  const decisionStatus = settingsAiEngineRowStatus(
    hasDownloadedEngineModel(
      llamaDecision.downloadedModels,
      Object.keys(DECISION_MODELS)
    ),
    aiInitModes.llamaDecision
  );
  const embeddingsStatus = settingsAiEngineRowStatus(
    hasDownloadedEngineModel(
      llamaEmbeddings.downloadedModels,
      Object.keys(EMBEDDINGS_MODELS)
    ),
    aiInitModes.embeddings
  );

  const defaultWhisperLabel =
    WHISPER_MODELS.find((model) => model.id === defaultWhisperId)?.label ??
    formatModelLabel(defaultWhisperId);
  const defaultDecisionLabel =
    DECISION_MODELS[defaultDecisionId]?.name ||
    formatModelLabel(defaultDecisionId);
  const defaultFunctionLabel =
    FUNCTION_MODELS[defaultFunctionId]?.name ||
    formatModelLabel(defaultFunctionId);
  const defaultEmbeddingsLabel =
    EMBEDDINGS_MODELS[defaultEmbeddingsId]?.name ||
    formatModelLabel(defaultEmbeddingsId);

  return (
    <View
      className="mt-4 pt-4"
      style={{
        borderTopWidth: 1,
        borderTopColor: hsl("border", colorScheme),
      }}
    >
      <Typography
        variant="span"
        style={{
          paddingHorizontal: 8,
          paddingBottom: 8,
          color: hsl("muted-foreground", colorScheme),
          fontSize: 12,
          lineHeight: 16,
          fontFamily: "QuicksandBold",
        }}
      >
        {askAiOtherModelsSectionLabel()}
      </Typography>

      <SettingsSheetRow
        label={askAiOtherModelDecisionLabel()}
        subtitle={defaultDecisionLabel}
        subtitleLoaded={llamaDecision.currentModelId === defaultDecisionId}
        status={decisionStatus.status}
        statusTone={decisionStatus.statusTone}
        sheetTitle={askAiOtherModelDecisionLabel()}
        surface="none"
        className="px-2"
      >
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelToolsDispatcherLabel()}
        subtitle={defaultFunctionLabel}
        subtitleLoaded={
          llamaFunctionEngine.currentModelId === defaultFunctionId
        }
        status={functionStatus.status}
        statusTone={functionStatus.statusTone}
        sheetTitle={askAiOtherModelToolsDispatcherLabel()}
        surface="none"
        className="px-2"
      >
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelSpeechToTextLabel()}
        subtitle={defaultWhisperLabel}
        subtitleLoaded={whisper.currentModelId === defaultWhisperId}
        status={whisperStatus.status}
        statusTone={whisperStatus.statusTone}
        sheetTitle={askAiOtherModelSpeechToTextLabel()}
        surface="none"
        className="px-2"
      >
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
      </SettingsSheetRow>

      <SettingsSheetRow
        label={askAiOtherModelEmbeddingsLabel()}
        subtitle={defaultEmbeddingsLabel}
        subtitleLoaded={llamaEmbeddings.currentModelId === defaultEmbeddingsId}
        status={embeddingsStatus.status}
        statusTone={embeddingsStatus.statusTone}
        sheetTitle={askAiOtherModelEmbeddingsLabel()}
        surface="none"
        className="px-2"
        borderBottom={false}
      >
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
      </SettingsSheetRow>
    </View>
  );
}
