import type {
  Embedding,
  Folder,
  FolderEmbedding,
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
import {
  collectFolderEmbeddingSources,
  generateFolderEmbeddings,
} from "./generateFolderEmbeddings";

export { embeddingSourceText };

export type GeneratedLocalEmbeddings = {
  thoughts: Embedding[];
  titles: TitleContentEmbedding[];
  folders: FolderEmbedding[];
};

export type GenerateLocalEmbeddingsInput = {
  thoughts?: Thought[];
  notes?: Note[];
  folders?: Array<Folder | { id: string; label: string }>;
};

const emptyGeneratedEmbeddings = (): GeneratedLocalEmbeddings => ({
  thoughts: [],
  titles: [],
  folders: [],
});

export const useGenerateLocalEmbeddingsService = () => {
  const { embed } = useLlamaEmbeddings();
  const runWithAi = useRunWithAi();

  const generateEmbeddings = async (
    input: GenerateLocalEmbeddingsInput | Thought[]
  ): Promise<GeneratedLocalEmbeddings> => {
    const thoughts = Array.isArray(input) ? input : (input.thoughts ?? []);
    const notes = Array.isArray(input) ? [] : (input.notes ?? []);
    const folders = Array.isArray(input) ? [] : (input.folders ?? []);
    const titles = collectTitleEmbeddingSources({ thoughts, notes });
    const folderSources = collectFolderEmbeddingSources(folders);

    if (
      thoughts.length === 0 &&
      titles.length === 0 &&
      folderSources.length === 0
    ) {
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
            const folderEmbeddings = await generateFolderEmbeddings(
              folderSources,
              embed
            );

            return {
              thoughts: thoughtEmbeddings,
              titles: titleEmbeddings,
              folders: folderEmbeddings,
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
