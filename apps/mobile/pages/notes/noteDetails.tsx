import { PageContainer } from "@/components/layout/page/pageContainer";
import { useEditNote } from "@/features/notes/editNote/hooks/useEditNote";
import { EditNoteFeature } from "@/features/notes/editNote/views";
import { NoteDetailsFeature } from "@/features/notes/noteDetails/views";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

export const NoteDetailsPage = () => {
  const local = useLocalSearchParams();
  const [open, setOpen] = useState(false);

  const { editNoteAction } = useEditNote();

  const deleteNoteAction = async () => {
    console.log("deleteNoteAction");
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
          { label: "Delete Note", icon: "trash-2", action: deleteNoteAction },
          { label: "Settings", icon: "settings", href: "/settings" },
        ],
        state: { open, setOpen },
      }}
    >
      <NoteDetailsFeature />
    </PageContainer>
  );
};
