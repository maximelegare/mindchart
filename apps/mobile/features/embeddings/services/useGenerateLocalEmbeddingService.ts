import { Embedding, Thought, getThoughtPlainText } from "@repo/zod-schemas";

import { generateID } from "@/utils/genrateID";
import { useLlamaEmbeddings } from "@/features/llama/hooks/useLlamaEmbeddings";
import { useRunWithAi } from "@/features/aiManager/hooks/useRunWithAi";
import { logAiEvent } from "@/features/aiManager/services/aiLog";

export const embeddingSourceText = (thought: Thought) =>
  (getThoughtPlainText(thought) || "").trim() || thought.semanticLabel;

export const useGenerateLocalEmbeddingsService = () => {
  const { embed } = useLlamaEmbeddings();
  const runWithAi = useRunWithAi();

  const generateEmbeddings = async (
    thoughts: Thought[]
  ): Promise<Embedding[]> => {
    if (thoughts.length === 0) return [];

    try {
      return (
        (await runWithAi(
          "embeddings",
          async (state) => {
            if (!state.ready) return [];

            logAiEvent("embeddings", "run", state.modelId);
            const embeddings: Embedding[] = [];

            for (const thought of thoughts) {
              const textToEmbed = embeddingSourceText(thought);
              const vector = await embed(textToEmbed, "document");

              const floatArray =
                vector instanceof Float32Array
                  ? vector.slice()
                  : new Float32Array(vector);
              embeddings.push({
                id: generateID(),
                thoughtId: thought.id,
                embedding:
                  floatArray.buffer as unknown as Embedding["embedding"],
                createdAt: new Date().toISOString(),
              });
            }

            return embeddings;
          },
          { optional: true }
        )) ?? []
      );
    } catch (error) {
      console.warn("Embeddings skipped:", error);
      return [];
    }
  };
  return { generateEmbeddings };
};
