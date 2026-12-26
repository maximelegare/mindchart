import { memo, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { useRouter } from "expo-router";
import { Note } from "@repo/zod-schemas";
import { CardTitleRow, pushNoteDetails } from "../shared/cardTitleRow";
import {
  NoteBottomSheet,
  type NoteBottomSheetHandle,
} from "@/features/notes/noteBottomSheet";
import { LONG_PRESS_MS } from "@/components/ui/longPressable";

export const NoteWithoutOverview: React.FC<Note> = memo(({ title, id }) => {
  const { push } = useRouter();
  const actionsRef = useRef<NoteBottomSheetHandle>(null);

  return (
    <View className="bg-card w-full rounded-2xl p-3.5 pb-4" collapsable={false}>
      <Pressable
        onPress={() => pushNoteDetails(push, id)}
        onLongPress={() => actionsRef.current?.open()}
        delayLongPress={LONG_PRESS_MS}
        accessibilityRole="button"
        accessibilityLabel={title}
        android_ripple={{ color: "transparent" }}
        style={StyleSheet.absoluteFillObject}
      />
      <NoteBottomSheet ref={actionsRef} noteId={id} />
      <View pointerEvents="box-none">
        <CardTitleRow title={title} />
      </View>
    </View>
  );
});
