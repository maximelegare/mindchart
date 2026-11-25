import {
  getAllThoughtsWithEmbeddingsQuery,
  getOPDatabase,
  upsertEmbeddingsQuery,
} from "@repo/sqlite";
import { Embedding, Thought } from "@repo/zod-schemas";

import { runWithAi } from "@/features/aiManager/services/aiEngineRegistry";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { embedText } from "@/features/llama/utils/embedText";
import { generateID } from "@/utils/genrateID";

import { embeddingSourceText } from "./useGenerateLocalEmbeddingService";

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

const toStoredEmbedding = (
  thoughtId: string,
  vector: Float32Array
): Embedding => {
  const floatArray =
    vector instanceof Float32Array ? vector.slice() : new Float32Array(vector);
  return {
    id: generateID(),
    thoughtId,
    embedding: floatArray.buffer as unknown as Embedding["embedding"],
    createdAt: new Date().toISOString(),
  };
};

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

    const embeddings: Embedding[] = [];
    let skipped = 0;

    for (const thought of thoughts) {
      const textToEmbed = embeddingSourceText(thought);
      if (!textToEmbed) {
        skipped += 1;
        continue;
      }

      const vector = await embedText(textToEmbed, "document");
      if (vector.length === 0) {
        skipped += 1;
        continue;
      }

      embeddings.push(toStoredEmbedding(thought.id, vector));
    }

    if (embeddings.length > 0) {
      await upsertEmbeddingsQuery(db, embeddings);
    }

    return { updated: embeddings.length, skipped };
  });
};
