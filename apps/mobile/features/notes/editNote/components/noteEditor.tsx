import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui";
import { Icon } from "@/components/ui/icons/icon";
import { EditNotePreview } from "./editNotePreview";
import { useControllers } from "@/api/controllers/useControllers";
import { parseNoteAndThoughts } from "../../shared/utils/parseNoteAndThoughts";
import { Note } from "@repo/zod-schemas";

// import { useBottomSheetModal } from "@gorhom/bottom-sheet";

export const NoteEditor = ({ noteId }: { noteId: string }) => {
  const { useFetchNoteDetails } = useControllers().notesAndThoughts;
  const { useFetchAllCategoriesQuery } = useControllers().categories;
  const { data: categoriesData } = useFetchAllCategoriesQuery();

  const { data } = useFetchNoteDetails(noteId);

  const parsedData = parseNoteAndThoughts(data);

  if (!parsedData) return;
  const { title, thoughts, summary, id } = parsedData[0];

  const note: Note = {
    id,
    title,
    topicId: "test",
    summary: summary,
  };

  return (
    <>
      <BottomSheet>
        <BottomSheetOpenTrigger asChild className="w-fit">
          <TouchableOpacity className=" flex-row items-center gap-3">
            <Icon size={18} name="pencil" color="background" />
            <Typography>Edit Note</Typography>
          </TouchableOpacity>
        </BottomSheetOpenTrigger>
        <BottomSheetContent
          style={{ zIndex: 100 }}
          enablePanDownToClose={true}
          enableContentPanningGesture={false}
        >
          <BottomSheetView
            className="gap-5 pt-6 bg-background"
            style={{ left: 19 }}
          >
            <BottomSheetHeader className="bg-background  gap-2">
              <View className="flex-row justify-start items-center gap-2">
                <Icon name="pencil" color="foreground" />
                <Typography variant="h3">EDIT NOTE</Typography>
              </View>
            </BottomSheetHeader>
            <ScrollView style={{ maxHeight: 800 }}>
              <EditNotePreview
                categories={categoriesData ?? []}
                note={note}
                thoughts={[...thoughts, ...thoughts]}
                topic={{
                  id: "test",
                  name: "test",
                  createdAt: "test",
                  embedding: new Float32Array(),
                }}
                onAction={() => {}}
              />
            </ScrollView>
          </BottomSheetView>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
};
