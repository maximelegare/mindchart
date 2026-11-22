import React from "react";
import { Pressable, View } from "react-native";
import { useRouter } from "expo-router";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useNoteCreationStore } from "@/features/notes/noteCreation/context/noteCreationContext";
import { askAiOpenNoteAccessibilityLabel } from "../labels/askAiLabels";

export const AskAiNoteChip = ({
  noteId,
  title,
}: {
  noteId: string;
  title: string;
}) => {
  const router = useRouter();
  const { colorScheme } = useColorScheme();
  const requestFabClose = useNoteCreationStore(
    (state) => state.requestFabClose
  );
  const label = title.trim() || "Note";

  const handlePress = () => {
    requestFabClose();
    router.push({
      pathname: "/notes/[id]",
      params: { id: noteId },
    });
  };

  return (
    <Pressable
      onPress={handlePress}
      accessibilityRole="button"
      accessibilityLabel={askAiOpenNoteAccessibilityLabel(label)}
      className="self-start max-w-[90%] rounded-2xl px-3 py-2 flex-row items-center gap-2"
      style={{
        backgroundColor: hsl("secondary", colorScheme),
        borderColor: hsl("border", colorScheme),
        borderWidth: 1,
      }}
    >
      <Icon name="notebook-text" size={16} color="secondary-foreground" />
      <View className="flex-1 min-w-0">
        <Typography
          variant="h5"
          className="text-secondary-foreground"
          numberOfLines={2}
        >
          {label}
        </Typography>
      </View>
    </Pressable>
  );
};
