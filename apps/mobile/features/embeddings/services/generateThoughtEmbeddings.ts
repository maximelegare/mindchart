import { Embedding, Thought, getThoughtPlainText } from "@repo/zod-schemas";

import { generateID } from "@/utils/genrateID";
import type { EmbeddingTask } from "@/features/llama/utils/formatEmbeddingInput";

export const embeddingSourceText = (thought: Thought) =>
  (getThoughtPlainText(thought) || "").trim() || thought.semanticLabel;

export type EmbedFn = (
  text: string,
  task: EmbeddingTask
) => Promise<Float32Array>;

export const generateThoughtEmbeddings = async (
  thoughts: Thought[],
  embed: EmbedFn
): Promise<Embedding[]> => {
  const embeddings: Embedding[] = [];

  for (const thought of thoughts) {
    const textToEmbed = embeddingSourceText(thought);
    if (!textToEmbed) continue;

    const vector = await embed(textToEmbed, "document");
    const floatArray =
      vector instanceof Float32Array
        ? vector.slice()
        : new Float32Array(vector);

    embeddings.push({
      id: generateID(),
      thoughtId: thought.id,
      embedding: floatArray.buffer as unknown as Embedding["embedding"],
      createdAt: new Date().toISOString(),
    });
  }

  return embeddings;
};
