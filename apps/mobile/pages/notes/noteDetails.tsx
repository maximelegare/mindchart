import { PageContainer } from "@/components/layout/page/pageContainer";
import { EditNoteFeature } from "@/features/notes/editNote/views";
import { NoteDetailsFeature } from "@/features/notes/noteDetails/views";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";

export const NoteDetailsPage = () => {
  const local = useLocalSearchParams();
  const [open, setOpen] = useState(false);
  return (
    <PageContainer
      headerVariant="tab"
      title="Note"
      moreOptionsMenu={{
        links: [
          { label: "Settings", icon: "settings", href: "/settings" },
          {
            label: "Edit Note",
            icon: "pencil",
            component: (
              <EditNoteFeature noteId={local.id as string} setOpen={setOpen} />
            ),
          },
        ],
        state: { open, setOpen },
      }}
    >
      <NoteDetailsFeature />
    </PageContainer>
  );
};
