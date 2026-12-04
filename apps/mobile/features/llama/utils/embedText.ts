import { getEmbeddingRuntime } from "../runtime/embeddingsRuntime";
import {
  formatEmbeddingInput,
  type EmbeddingTask,
} from "./formatEmbeddingInput";

export const normalizeEmbeddingVector = (
  embeddingResult: unknown
): Float32Array => {
  if (embeddingResult == null) {
    return new Float32Array();
  }
  if (embeddingResult instanceof Float32Array) {
    return embeddingResult;
  }
  if (Array.isArray(embeddingResult)) {
    return new Float32Array(embeddingResult);
  }
  if (ArrayBuffer.isView(embeddingResult)) {
    return Float32Array.from(embeddingResult as unknown as ArrayLike<number>);
  }
  if (
    typeof embeddingResult === "object" &&
    embeddingResult !== null &&
    "embedding" in embeddingResult
  ) {
    return normalizeEmbeddingVector(
      (embeddingResult as { embedding: unknown }).embedding
    );
  }
  if (
    typeof embeddingResult === "object" &&
    embeddingResult !== null &&
    "length" in embeddingResult &&
    typeof (embeddingResult as { length: unknown }).length === "number"
  ) {
    const len = (embeddingResult as { length: number }).length;
    if (len > 0) {
      try {
        return Float32Array.from(
          Array.from(embeddingResult as ArrayLike<number>)
        );
      } catch {
        /* fall through */
      }
    }
  }
  return new Float32Array();
};

export const embedText = async (text: string, task: EmbeddingTask) => {
  const embeddingContext = getEmbeddingRuntime();
  if (!embeddingContext) {
    throw new Error("Embedding model not initialized.");
  }
  const embeddingResult = await embeddingContext.embedding(
    formatEmbeddingInput(text, task)
  );
  return normalizeEmbeddingVector(embeddingResult);
};
