import {
  getAllThoughtsWithEmbeddingsQuery,
  getFolderEmbeddingSourcesQuery,
  getOPDatabase,
  getTitleEmbeddingSourcesQuery,
  updateFolderEmbeddingsQuery,
  updateTitleContentEmbeddingsQuery,
  upsertEmbeddingsQuery,
} from "@repo/sqlite";
import { Embedding, Thought } from "@repo/zod-schemas";

import { runWithAi } from "@/features/aiManager/services/aiEngineRegistry";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { embedText } from "@/features/llama/utils/embedText";
import { generateID } from "@/utils/genrateID";

import { generateThoughtEmbeddings } from "./generateThoughtEmbeddings";
import { generateTitleEmbeddings } from "./generateTitleEmbeddings";
import { generateFolderEmbeddings } from "./generateFolderEmbeddings";

export type UpdateAllEmbeddingsForGemma2Result = {
  updated: number;
  skipped: number;
};

const uniqueThoughts = (thoughts: Thought[]) => {
  const seen = new Set<string>();
  const unique: Thought[] = [];
  for (const thought of thoughts) {
    if (seen.has(thought.id)) continue;
    seen.add(thought.id);
    unique.push(thought);
  }
  return unique;
};

const withCreatedAt = (embeddings: Embedding[]): Embedding[] =>
  embeddings.map((embedding) => ({
    ...embedding,
    id: embedding.id || generateID(),
    createdAt: embedding.createdAt || new Date().toISOString(),
  }));

export const updateAllEmbeddingsForGemma2 = async (): Promise<
  UpdateAllEmbeddingsForGemma2Result | undefined
> => {
  return runWithAi("embeddings", async (state) => {
    if (!state.ready) {
      throw new Error("EmbeddingGemma 2 is not ready. Enable it in Settings.");
    }

    logAiEvent("embeddings", "update all (EmbeddingGemma 2)", state.modelId);

    const db = getOPDatabase();
    const thoughts = uniqueThoughts(
      (await getAllThoughtsWithEmbeddingsQuery(db)) ?? []
    );
    const titles = await getTitleEmbeddingSourcesQuery(db);
    const folders = await getFolderEmbeddingSourcesQuery(db);

    const thoughtEmbeddings = withCreatedAt(
      await generateThoughtEmbeddings(thoughts, embedText)
    );
    const titleEmbeddings = await generateTitleEmbeddings(titles, embedText);
    const folderEmbeddings = await generateFolderEmbeddings(folders, embedText);

    const skipped =
      thoughts.length -
      thoughtEmbeddings.length +
      (titles.length - titleEmbeddings.length) +
      (folders.length - folderEmbeddings.length);

    if (thoughtEmbeddings.length > 0) {
      await upsertEmbeddingsQuery(db, thoughtEmbeddings);
    }
    if (titleEmbeddings.length > 0) {
      await updateTitleContentEmbeddingsQuery(db, titleEmbeddings);
    }
    if (folderEmbeddings.length > 0) {
      await updateFolderEmbeddingsQuery(db, folderEmbeddings);
    }

    return {
      updated:
        thoughtEmbeddings.length +
        titleEmbeddings.length +
        folderEmbeddings.length,
      skipped,
    };
  });
};
