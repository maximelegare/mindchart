import { useControllers } from "@/api/controllers/useControllers";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { EditNoteFeature } from "@/features/notes/editNote/views";
import { NoteDetailsFeature } from "@/features/notes/noteDetails/views";
import { Note, Thought } from "@repo/zod-schemas";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

export const NoteDetailsPage = () => {
  const local = useLocalSearchParams();
  const [open, setOpen] = useState(false);

  const { embeddings, notesAndThoughts } = useControllers();

  const { useGenerateLocalEmbeddingsMutation, useUpdateEmbeddingsMutation } =
    embeddings;
  const { useUpdateNoteAndThoughtsMutation, useDeleteThoughtsByIdsMutation } =
    notesAndThoughts;
  const { mutateAsync: generateLocalEmbeddingsMutateAsync } =
    useGenerateLocalEmbeddingsMutation();

  const { mutateAsync: updateEmbeddingsMutateAsync } =
    useUpdateEmbeddingsMutation();
  const { mutateAsync: updateNoteAndThoughtsMutateAsync } =
    useUpdateNoteAndThoughtsMutation();
  const { mutateAsync: deleteThoughtsByIdsMutateAsync } =
    useDeleteThoughtsByIdsMutation();

  const editNoteAction = async (
    note: Note,
    thoughts: (Thought & { status: "new" | "updated" })[],
    thoughtsToDelete: string[]
  ) => {
    const embeddings = await generateLocalEmbeddingsMutateAsync({ thoughts });
    await updateEmbeddingsMutateAsync({ data: embeddings });
    await updateNoteAndThoughtsMutateAsync({ note, thoughts });
    await deleteThoughtsByIdsMutateAsync({ ids: thoughtsToDelete });
  };

  return (
    <PageContainer
      headerVariant="tab"
      title="Note"
      moreOptionsMenu={{
        links: [
          {
            label: "Edit Note",
            icon: "pencil",
            component: (
              <EditNoteFeature
                noteId={local.id as string}
                setOpen={setOpen}
                onAction={editNoteAction}
              />
            ),
          },
          { label: "Settings", icon: "settings", href: "/settings" },
        ],
        state: { open, setOpen },
      }}
    >
      <NoteDetailsFeature />
    </PageContainer>
  );
};
