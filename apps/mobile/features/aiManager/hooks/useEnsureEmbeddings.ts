import { useCallback } from "react";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { EMBEDDINGS_MODELS } from "@/features/llama/data/models/embeddings/embeddingsModels";
import { getEmbeddingRuntime } from "@/features/llama/runtime/embeddingsRuntime";
import { isAiAuto, isAiDisabled } from "../services/aiManager";

const EMBEDDING_MODEL_KEYS = Object.keys(EMBEDDINGS_MODELS);

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForEmbeddingRuntime(timeoutMs = 60_000) {
  const started = Date.now();
  while (Date.now() - started < timeoutMs) {
    if (getEmbeddingRuntime()) return true;
    await wait(50);
  }
  return !!getEmbeddingRuntime();
}

export function useEnsureEmbeddings() {
  const llamaEmbeddingsModel = useAISettingsPreferences(
    (state) => state.llamaEmbeddings
  );
  const {
    downloadedModels,
    isInitializingEmbedding,
    initializeEmbeddingModel,
    releaseEmbedding,
  } = useLlamaEmbeddings();

  const ensure = useCallback(async () => {
    if (isAiDisabled("embeddings")) return false;

    const downloadedKey = downloadedModels[llamaEmbeddingsModel]
      ? llamaEmbeddingsModel
      : EMBEDDING_MODEL_KEYS.find((key) => downloadedModels[key]);

    if (!downloadedKey) return false;
    if (getEmbeddingRuntime()) return true;

    if (isInitializingEmbedding) {
      return waitForEmbeddingRuntime();
    }

    try {
      await initializeEmbeddingModel(downloadedKey);
      return !!getEmbeddingRuntime();
    } catch (error) {
      console.warn("AI manager skipped embeddings init:", error);
      return false;
    }
  }, [
    downloadedModels,
    initializeEmbeddingModel,
    isInitializingEmbedding,
    llamaEmbeddingsModel,
  ]);

  const releaseIfAuto = useCallback(async () => {
    if (!isAiAuto("embeddings")) return;
    try {
      await releaseEmbedding();
    } catch (error) {
      console.warn("AI manager skipped embeddings unload:", error);
    }
  }, [releaseEmbedding]);

  return { ensure, releaseIfAuto };
}
