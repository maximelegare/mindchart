import { useQueryClient } from "@tanstack/react-query";
import { useControllers } from "@/api/controllers/useControllers";
import { Note, Thought } from "@repo/zod-schemas";
import { runThoughtNlpInBackground } from "@/features/nlp/runThoughtNlpInBackground";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { embeddingSourceText } from "@/features/embeddings/services/useGenerateLocalEmbeddingService";

export const useEditNote = () => {
  const queryClient = useQueryClient();
  const { embeddings, notesAndThoughts } = useControllers();

  const {
    useGenerateLocalEmbeddingsMutation,
    useUpdateEmbeddingsMutation,
    useInsertEmbeddingsMutation,
    useDeleteEmbeddingsByThoughtIdsMutation,
    useUpsertTitleContentEmbeddingsMutation,
  } = embeddings;
  const { useUpdateNoteAndThoughtsMutation, useDeleteThoughtsByIdsMutation } =
    notesAndThoughts;
  const { mutateAsync: generateLocalEmbeddingsMutateAsync } =
    useGenerateLocalEmbeddingsMutation();

  const { mutateAsync: insertEmbeddingsMutateAsync } =
    useInsertEmbeddingsMutation();
  const { mutateAsync: updateEmbeddingsMutateAsync } =
    useUpdateEmbeddingsMutation();
  const { mutateAsync: deleteEmbeddingsByThoughtIdsMutateAsync } =
    useDeleteEmbeddingsByThoughtIdsMutation();
  const { mutateAsync: upsertTitleContentEmbeddingsMutateAsync } =
    useUpsertTitleContentEmbeddingsMutation();
  const { mutateAsync: updateNoteAndThoughtsMutateAsync } =
    useUpdateNoteAndThoughtsMutation();
  const { mutateAsync: deleteThoughtsByIdsMutateAsync } =
    useDeleteThoughtsByIdsMutation();

  const editNoteAction = async (
    note: Note,
    thoughts: (Thought & { status: "new" | "updated" })[],
    thoughtsToDelete: string[],
    originalThoughts: Thought[]
  ) => {
    await updateNoteAndThoughtsMutateAsync({ note, thoughts });
    runThoughtNlpInBackground(thoughts, queryClient);
    await deleteThoughtsByIdsMutateAsync({ ids: thoughtsToDelete });

    void (async () => {
      const originalById = new Map(
        originalThoughts.map((thought) => [thought.id, thought])
      );
      const updatedThoughtIds = thoughts
        .filter((thought) => {
          if (thought.status !== "updated") return false;
          const original = originalById.get(thought.id);
          if (!original) return false;
          return embeddingSourceText(thought) !== embeddingSourceText(original);
        })
        .map((thought) => thought.id);
      const deleteStaleEmbeddings = async () => {
        if (updatedThoughtIds.length === 0) return;
        await deleteEmbeddingsByThoughtIdsMutateAsync({
          thoughtIds: updatedThoughtIds,
        });
        logAiEvent(
          "embeddings",
          `deleted stale (${updatedThoughtIds.length} thoughts)`
        );
      };

      try {
        const generatedEmbeddings = await generateLocalEmbeddingsMutateAsync({
          thoughts,
          notes: [note],
        });
        const newThoughtIdSet = new Set(
          thoughts.filter((t) => t.status === "new").map((t) => t.id)
        );
        const embeddingsToInsert = generatedEmbeddings.thoughts.filter((e) =>
          newThoughtIdSet.has(e.thoughtId)
        );
        const embeddingsToUpdate = generatedEmbeddings.thoughts.filter(
          (e) => !newThoughtIdSet.has(e.thoughtId)
        );

        if (embeddingsToInsert.length > 0) {
          await insertEmbeddingsMutateAsync({ data: embeddingsToInsert });
        }
        if (embeddingsToUpdate.length > 0) {
          await updateEmbeddingsMutateAsync({ data: embeddingsToUpdate });
        }
        if (generatedEmbeddings.titles.length > 0) {
          await upsertTitleContentEmbeddingsMutateAsync({
            data: generatedEmbeddings.titles,
          });
        }

        if (generatedEmbeddings.thoughts.length === 0) {
          await deleteStaleEmbeddings();
        }
      } catch (error) {
        console.warn("Embeddings skipped:", error);
        await deleteStaleEmbeddings();
      }
    })();
  };

  return {
    editNoteAction,
  };
};
