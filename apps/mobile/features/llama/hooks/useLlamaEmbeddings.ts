import { useCallback, useContext } from "react";
import { LlamaContextInstance } from "@/features/llama/context/llamaContext";
import { getEmbeddingRuntime } from "../runtime/embeddingsRuntime";
import { ModelId } from "../data/types";
import { embedText } from "../utils/embedText";
import type { EmbeddingTask } from "../utils/formatEmbeddingInput";

export const useLlamaEmbeddings = () => {
  const context = useContext(LlamaContextInstance);
  if (!context) {
    throw new Error("useLlamaEmbeddings must be used within a LlamaProvider");
  }

  const embed = useCallback(
    async (text: string, task: EmbeddingTask) => embedText(text, task),
    []
  );

  const embedBatch = useCallback(async (texts: string[]) => {
    const embeddingContext = getEmbeddingRuntime();
    if (!embeddingContext) {
      throw new Error("Embedding model not initialized.");
    }
    return Promise.all(texts.map((text) => embedText(text, "document")));
  }, []);

  return {
    ...context,
    embed,
    embedBatch,
    currentModelId: context.currentEmbeddingModelId as ModelId,
    isReady:
      !!(getEmbeddingRuntime() ?? context.embeddingContext) &&
      !context.isInitializingEmbedding &&
      !context.isDownloading,
  };
};
