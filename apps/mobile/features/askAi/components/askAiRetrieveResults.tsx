import React from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import type { AskAiRetrieveNotesPayload } from "../utils/parseAskAiRetrieveNotes";
import { askAiRetrieveEmptyLabel } from "../labels/askAiLabels";
import { AskAiNoteChip } from "./askAiNoteChip";

export const AskAiRetrieveResults = ({
  payload,
  timestamp,
}: {
  payload: AskAiRetrieveNotesPayload;
  timestamp?: string;
}) => {
  const { colorScheme } = useColorScheme();

  if (!payload.ok || payload.matches.length === 0) {
    return (
      <View
        className="self-start max-w-[85%] rounded-2xl px-3 py-2"
        style={{
          backgroundColor: hsl("muted", colorScheme),
        }}
      >
        <Typography className="text-foreground">
          {payload.error || askAiRetrieveEmptyLabel()}
        </Typography>
        {timestamp ? (
          <Typography
            variant="span"
            className="mt-1 text-xs text-foreground"
            style={{ opacity: 0.55, textAlign: "right" }}
          >
            {timestamp}
          </Typography>
        ) : null}
      </View>
    );
  }

  return (
    <View className="self-start w-full" style={{ maxWidth: "90%", gap: 8 }}>
      {payload.matches.map((match) => (
        <View key={`${match.noteId}-${match.thoughtId}`}>
          <AskAiNoteChip noteId={match.noteId} title={match.noteTitle} />
          {match.text ? (
            <Typography
              variant="span"
              className="mt-1 px-1 text-foreground"
              numberOfLines={3}
              style={{
                opacity: 0.7,
                fontSize: 13,
                lineHeight: 18,
              }}
            >
              {match.text}
            </Typography>
          ) : null}
        </View>
      ))}
      {timestamp ? (
        <Typography
          variant="span"
          className="text-xs text-foreground"
          style={{ opacity: 0.55, textAlign: "right" }}
        >
          {timestamp}
        </Typography>
      ) : null}
    </View>
  );
};
