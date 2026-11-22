import React from "react";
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
    releaseDecision,
    deleteModel,
  } = useLlamaDecision();
  const setLlamaDecisionModel = useAISettingsPreferences(
    (state) => state.setLlamaDecisionModel
  );

  const { openModal, closeModal } = useModal();

  const handleModelAction = async (modelKey: keyof typeof DECISION_MODELS) => {
    if (isDownloading || isInitializingDecision) return;
    try {
      await initializeDecisionModel(modelKey);
      setLlamaDecisionModel(modelKey);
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
        isDownloading={isDownloading}
        activeDownloadModelId={activeDownloadModelId}
        isInitializingDecision={isInitializingDecision}
        downloadProgress={downloadProgress}
        downloadedModels={downloadedModels}
        onInitialize={handleModelAction}
        onRelease={releaseDecision}
        onDelete={handleDelete}
      />
    </Gutter>
  );
};
