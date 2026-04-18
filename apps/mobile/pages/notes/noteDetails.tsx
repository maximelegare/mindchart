import { PageContainer } from "@/components/layout/page/pageContainer";
import { EditNoteFeature } from "@/features/notes/editNote/views";
import { NoteDetailsFeature } from "@/features/notes/noteDetails/views";
import { useLocalSearchParams } from "expo-router";

export const NoteDetailsPage = () => {
  const local = useLocalSearchParams();
  return (
    <PageContainer
      headerVariant="tab"
      title="Note"
      moreOptionsMenuLinks={[
        { label: "Settings", icon: "settings", href: "/settings" },
        {
          label: "Edit",
          icon: "pencil",
          component: <EditNoteFeature noteId={local.id as string} />,
        },
      ]}
    >
      <NoteDetailsFeature />
    </PageContainer>
  );
};
