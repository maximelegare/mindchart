import { Embedding, Thought, getThoughtPlainText } from "@repo/zod-schemas";

import { generateID } from "@/utils/genrateID";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useEnsureEmbeddings } from "@/features/aiManager/hooks/useEnsureEmbeddings";
import { getEmbeddingRuntime } from "@/features/llama/runtime/embeddingsRuntime";

export const useGenerateLocalEmbeddingsService = () => {
  const { embed } = useLlamaEmbeddings();
  const { ensure, releaseIfAuto } = useEnsureEmbeddings();

  const generateEmbeddings = async (
    thoughts: Thought[]
  ): Promise<Embedding[]> => {
    try {
      const ready = await ensure();
      if (!ready || !getEmbeddingRuntime()) return [];

      const embeddings: Embedding[] = [];

      for (const thought of thoughts) {
        const textToEmbed =
          (getThoughtPlainText(thought) || "").trim() || thought.semanticLabel;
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
    } catch (error) {
      console.warn("Embeddings skipped:", error);
      return [];
    } finally {
      await releaseIfAuto();
    }
  };
  return { generateEmbeddings };
};
