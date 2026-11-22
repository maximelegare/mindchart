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
  timestamp,
}: {
  noteId: string;
  title: string;
  timestamp?: string;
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
      className="self-start rounded-2xl px-3 py-2"
      style={{
        backgroundColor: hsl("muted", colorScheme),
        maxWidth: "100%",
      }}
    >
      <View className="flex-row items-center gap-2">
        <View className="h-5 w-5 shrink-0 items-center justify-center">
          <Icon name="notebook-text" size={16} color="foreground" />
        </View>
        <Typography
          variant="h5"
          className="text-foreground"
          numberOfLines={2}
          style={{ flexShrink: 1, includeFontPadding: false }}
        >
          {label}
        </Typography>
      </View>
      {timestamp ? (
        <Typography
          variant="span"
          className="mt-1 text-xs text-foreground"
          style={{ opacity: 0.55, textAlign: "right" }}
        >
          {timestamp}
        </Typography>
      ) : null}
    </Pressable>
  );
};
