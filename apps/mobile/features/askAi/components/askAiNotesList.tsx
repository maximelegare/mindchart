import { useCallback, useMemo } from "react";
import { ScrollView, View } from "react-native";
import { useRouter } from "expo-router";
import { Typography } from "@/components/ui/typography";
import { useControllers } from "@/api/controllers/useControllers";
import {
  NoteWithThoughts,
  thoughtToOverviewItem,
} from "@/features/contentList/components/cards/noteWithOverview";
import { parseNoteAndThoughts } from "@/features/notes/shared/utils/parseNoteAndThoughts";
import { useNoteCreationStore } from "@/features/notes/noteCreation/context/noteCreationContext";
import {
  askAiCreatingNoteLabel,
  askAiNotesEmptyLabel,
} from "../labels/askAiLabels";

export const AskAiNotesList = ({
  noteIds,
  active,
  isCreating,
}: {
  noteIds: string[];
  active: boolean;
  isCreating?: boolean;
}) => {
  const router = useRouter();
  const requestFabClose = useNoteCreationStore(
    (state) => state.requestFabClose
  );
  const { useFetchNotesByIdsWithThoughtsQuery } =
    useControllers().notesAndThoughts;
  const { data } = useFetchNotesByIdsWithThoughtsQuery(noteIds, {
    enabled: active && noteIds.length > 0,
  });

  const openNote = useCallback(
    (id: string) => {
      requestFabClose();
      router.push({
        pathname: "/notes/[id]",
        params: { id },
      });
    },
    [requestFabClose, router]
  );

  const notes = useMemo(() => {
    const parsed = parseNoteAndThoughts(data) ?? [];
    const byId = new Map(parsed.map((note) => [note.id, note]));
    return noteIds
      .map((id) => byId.get(id))
      .filter((note): note is NonNullable<typeof note> => note != null);
  }, [data, noteIds]);

  if (noteIds.length === 0 && !isCreating) {
    return (
      <View className="flex-1 items-center justify-center px-6">
        <Typography variant="p" className="text-center text-muted-foreground">
          {askAiNotesEmptyLabel()}
        </Typography>
      </View>
    );
  }

  return (
    <ScrollView className="flex-1" keyboardShouldPersistTaps="handled">
      <View className="gap-2 px-3 py-3">
        {isCreating ? (
          <Typography variant="muted" className="px-1">
            {askAiCreatingNoteLabel()}
          </Typography>
        ) : null}
        {notes.map((note) => (
          <NoteWithThoughts
            key={note.id}
            id={note.id}
            title={note.title}
            date={note.createdAt ?? ""}
            overviewItems={note.thoughts.map(thoughtToOverviewItem)}
            onPress={openNote}
          />
        ))}
      </View>
    </ScrollView>
  );
};
