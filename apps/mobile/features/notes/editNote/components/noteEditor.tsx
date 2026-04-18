import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
  useBottomSheet,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui";
import { Icon } from "@/components/ui/icons/icon";
import { EditNotePreview } from "./editNotePreview";
import { useControllers } from "@/api/controllers/useControllers";
import { parseNoteAndThoughts } from "../../shared/utils/parseNoteAndThoughts";
import { Note } from "@repo/zod-schemas";

interface NoteEditorProps {
  noteId: string;
  setOpen: (open: boolean) => void;
}

export const NoteEditor = ({ noteId, setOpen }: NoteEditorProps) => {
  // Use the helper hook from your primitive file to get the ref and controls
  const { ref: sheetRef, close } = useBottomSheet();

  const { useFetchNoteDetails } = useControllers().notesAndThoughts;
  const { useFetchAllCategoriesQuery } = useControllers().categories;
  const { data: categoriesData } = useFetchAllCategoriesQuery();

  const { data } = useFetchNoteDetails(noteId);
  const parsedData = parseNoteAndThoughts(data);

  if (!parsedData) return null;

  const { title, thoughts, summary, id } = parsedData[0];

  const note: Note = {
    id,
    title,
    topicId: "test",
    summary: summary,
  };

  const onClose = () => {
    // Wait for the dropdown to close completely before closing the bottom sheet
    // Makes for a smoother experience
    setTimeout(() => {
      close();
    }, 150);
    // 2. Close the parent Dialog/Dropdown
    setOpen(false);
  };

  return (
    <BottomSheet>
      <BottomSheetOpenTrigger asChild className="w-fit">
        <TouchableOpacity className="flex-row items-center gap-3">
          <Icon size={18} name="pencil" color="background" />
          <Typography>Edit Note</Typography>
        </TouchableOpacity>
      </BottomSheetOpenTrigger>

      <BottomSheetContent
        ref={sheetRef}
        // snapPoints determines the height. "100%" makes it full screen.
        snapPoints={["100%"]}
        index={0}
        enablePanDownToClose={false}
        enableContentPanningGesture={false}
      >
        <BottomSheetView className="flex-1 gap-5 pt-6 bg-background">
          <BottomSheetHeader
            className="bg-background gap-2"
            onDismiss={() => setOpen(false)}
          >
            <View className="flex-row justify-start items-center gap-2">
              <Icon name="pencil" color="foreground" />
              <Typography variant="h3">EDIT NOTE</Typography>
            </View>
          </BottomSheetHeader>

          {/* flex-1 on ScrollView ensures it takes up the remaining vertical space */}
          <ScrollView
            className="flex-1"
            contentContainerStyle={{ paddingBottom: 40 }}
          >
            <EditNotePreview
              categories={categoriesData ?? []}
              note={note}
              // Example logic: doubling thoughts as in your original snippet
              thoughts={[...thoughts, ...thoughts]}
              topic={{
                id: "test",
                name: "test",
                createdAt: "test",
                embedding: new Float32Array(),
              }}
              onAction={onClose}
              onCancel={onClose}
            />
          </ScrollView>
        </BottomSheetView>
      </BottomSheetContent>
    </BottomSheet>
  );
};
