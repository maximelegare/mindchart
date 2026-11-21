import type { LlamaContext } from "llama.rn";

let embeddingContext: LlamaContext | null = null;

export const setEmbeddingRuntime = (context: LlamaContext | null) => {
  embeddingContext = context;
};

export const getEmbeddingRuntime = () => embeddingContext;
