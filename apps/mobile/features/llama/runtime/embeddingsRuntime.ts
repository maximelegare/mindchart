import type { LlamaContext } from "llama.rn";

let embeddingContext: LlamaContext | null = null;
let embeddingModelId: string | null = null;

export const setEmbeddingRuntime = (
  context: LlamaContext | null,
  modelId: string | null = null
) => {
  embeddingContext = context;
  embeddingModelId = context ? modelId : null;
};

export const getEmbeddingRuntime = () => embeddingContext;

export const getEmbeddingRuntimeModelId = () => embeddingModelId;
