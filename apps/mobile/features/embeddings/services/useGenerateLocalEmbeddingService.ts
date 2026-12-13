import type {
  Embedding,
  Note,
  Thought,
  TitleContentEmbedding,
} from "@repo/zod-schemas";

import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useRunWithAi } from "@/features/aiManager/hooks/useRunWithAi";
import { logAiEvent } from "@/features/aiManager/services/aiLog";

import {
  embeddingSourceText,
  generateThoughtEmbeddings,
} from "./generateThoughtEmbeddings";
import {
  collectTitleEmbeddingSources,
  generateTitleEmbeddings,
} from "./generateTitleEmbeddings";

export { embeddingSourceText };

export type GeneratedLocalEmbeddings = {
  thoughts: Embedding[];
  titles: TitleContentEmbedding[];
};

export type GenerateLocalEmbeddingsInput = {
  thoughts?: Thought[];
  notes?: Note[];
};

const emptyGeneratedEmbeddings = (): GeneratedLocalEmbeddings => ({
  thoughts: [],
  titles: [],
});

export const useGenerateLocalEmbeddingsService = () => {
  const { embed } = useLlamaEmbeddings();
  const runWithAi = useRunWithAi();

  const generateEmbeddings = async (
    input: GenerateLocalEmbeddingsInput | Thought[]
  ): Promise<GeneratedLocalEmbeddings> => {
    const thoughts = Array.isArray(input) ? input : (input.thoughts ?? []);
    const notes = Array.isArray(input) ? [] : (input.notes ?? []);
    const titles = collectTitleEmbeddingSources({ thoughts, notes });

    if (thoughts.length === 0 && titles.length === 0) {
      return emptyGeneratedEmbeddings();
    }

    try {
      return (
        (await runWithAi(
          "embeddings",
          async (state) => {
            if (!state.ready) return emptyGeneratedEmbeddings();

            logAiEvent("embeddings", "run", state.modelId);

            const thoughtEmbeddings = await generateThoughtEmbeddings(
              thoughts,
              embed
            );
            const titleEmbeddings = await generateTitleEmbeddings(
              titles,
              embed
            );

            return {
              thoughts: thoughtEmbeddings,
              titles: titleEmbeddings,
            };
          },
          { optional: true }
        )) ?? emptyGeneratedEmbeddings()
      );
    } catch (error) {
      console.warn("Embeddings skipped:", error);
      return emptyGeneratedEmbeddings();
    }
  };

  return { generateEmbeddings };
};
