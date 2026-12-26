import React, { useMemo } from "react";
import { useEnsureDownloadedDefault } from "@/features/settings/features/ai/hooks/useEnsureDownloadedDefault";
import { Gutter } from "@/components/ui/gutter";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { DECISION_MODELS } from "@/features/llama/data/models/decision/decisionModels";
import { useModal } from "@/components/ui/modal/modal";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { LlamaDecisionSettingsContent } from "./llamaDecisionSettingsContent";

export const LlamaDecisionSettings = () => {
  const {
    currentModelId,
    isDownloading,
    activeDownloadModelId,
    isInitializingDecision,
    downloadProgress,
    downloadedModels,
    initializeDecisionModel,
    downloadModel,
    releaseDecision,
    deleteModel,
  } = useLlamaDecision();
  const llamaDecisionDefault = useAISettingsPreferences(
    (state) => state.llamaDecision
  );
  const setLlamaDecisionModel = useAISettingsPreferences(
    (state) => state.setLlamaDecisionModel
  );
  const decisionModelIds = useMemo(
    () => Object.keys(DECISION_MODELS) as Array<keyof typeof DECISION_MODELS>,
    []
  );
  useEnsureDownloadedDefault(
    decisionModelIds,
    downloadedModels,
    llamaDecisionDefault,
    setLlamaDecisionModel
  );

  const { openModal, closeModal } = useModal();

  const handleModelAction = async (modelKey: keyof typeof DECISION_MODELS) => {
    if (isDownloading || isInitializingDecision) return;
    try {
      if (downloadedModels[modelKey]) {
        await initializeDecisionModel(modelKey);
      } else {
        await downloadModel(modelKey);
      }
    } catch (error) {
      console.error(error);
      openModal({
        modalName: "INITIALIZE_MODEL_ERROR",
        onConfirm: () => {
          closeModal();
        },
      });
    }
  };

  const handleDelete = (modelKey: string) => {
    openModal({
      modalName: "DELETE_MODEL_ACTION",
      onConfirm: () => {
        deleteModel(modelKey);
        closeModal();
      },
      onCancel: () => {
        closeModal();
      },
    });
  };

  return (
    <Gutter size="none" className="py-3 mt-4">
      <LlamaDecisionSettingsContent
        currentModelId={currentModelId}
        defaultModelId={llamaDecisionDefault}
        defaultModelLabel={
          DECISION_MODELS[llamaDecisionDefault]?.name ?? llamaDecisionDefault
        }
        isDownloading={isDownloading}
        activeDownloadModelId={activeDownloadModelId}
        isInitializingDecision={isInitializingDecision}
        downloadProgress={downloadProgress}
        downloadedModels={downloadedModels}
        onInitialize={handleModelAction}
        onSetDefault={(modelKey) => {
          if (!downloadedModels[modelKey]) return;
          setLlamaDecisionModel(modelKey);
        }}
        onRelease={releaseDecision}
        onDelete={handleDelete}
      />
    </Gutter>
  );
};
