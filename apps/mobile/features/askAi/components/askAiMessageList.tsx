import React, { useMemo } from "react";
import { ScrollView, View } from "react-native";
import type { AiChatMessage, Thought } from "@repo/zod-schemas";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useLocaleContext } from "@/features/translations/context/translations";
import { stripThinkTags } from "@/features/llama/utils/sanitizeLlamaMessages";
import { useControllers } from "@/api/controllers/useControllers";
import { parseNoteAndThoughts } from "@/features/notes/shared/utils/parseNoteAndThoughts";
import { ASK_AI_VOICE_SOURCE } from "../hooks/useAskAiChat";
import { formatAskAiMessageTime } from "../utils/formatMessageTime";
import { parseAskAiGeneratedNote } from "../utils/parseAskAiGeneratedNote";
import { parseAskAiRetrieveNotes } from "../utils/parseAskAiRetrieveNotes";
import { AskAiCommandMessageText } from "./askAiCommandToken";
import { AskAiNoteChip } from "./askAiNoteChip";
import { AskAiNoteDraftCard } from "./askAiNoteDraftCard";
import { AskAiRetrieveResults } from "./askAiRetrieveResults";
import {
  askAiCreatingNoteLabel,
  askAiThinkingLabel,
} from "../labels/askAiLabels";
import { useAskAiChatFilterStore } from "../context/askAiChatFilterStore";
import {
  isVisibleAskAiMessage,
  matchesAskAiFilters,
} from "../utils/filterAskAiMessages";

const titleFromToolContent = (content: string) => {
  try {
    const parsed = JSON.parse(content) as { title?: unknown };
    return typeof parsed.title === "string" ? parsed.title : "Note";
  } catch {
    return "Note";
  }
};

export { isAskAiNoteMessage } from "../utils/parseAskAiGeneratedNote";
export { isVisibleAskAiMessage };

const Bubble = ({
  align,
  isVoice,
  timestamp,
  children,
}: {
  align: "left" | "right";
  isVoice?: boolean;
  timestamp?: string;
  children: React.ReactNode;
}) => {
  const { colorScheme } = useColorScheme();
  const isUser = align === "right";
  const backgroundColor = isUser
    ? colorScheme === "dark"
      ? hsl("primary", colorScheme, 30)
      : hsl("secondary", colorScheme, 40)
    : hsl("muted", colorScheme);

  return (
    <View className={`max-w-[85%] ${isUser ? "self-end" : "self-start"}`}>
      <View
        className="rounded-2xl px-3 pt-2 pb-1.5"
        style={{ backgroundColor }}
      >
        {isVoice ? (
          <View className="absolute top-1.5 right-1.5">
            <Icon name="mic" size={12} color="primary-foreground" />
          </View>
        ) : null}
        <View className={isVoice ? "pr-4" : undefined}>{children}</View>
        {timestamp ? (
          <Typography
            variant="span"
            className={`mt-1 text-xs ${
              isUser ? "text-primary-foreground" : "text-foreground"
            }`}
            style={{
              opacity: 0.55,
              textAlign: isUser ? "right" : "left",
              alignSelf: isUser ? "flex-end" : "flex-start",
            }}
          >
            {timestamp}
          </Typography>
        ) : null}
      </View>
    </View>
  );
};

type SavedNotePreview = {
  title: string;
  thoughts: Thought[];
  showTitles?: boolean;
};

const MessageRow = ({
  message,
  locale,
  savedById,
}: {
  message: AiChatMessage;
  locale?: string;
  savedById: Map<string, SavedNotePreview>;
}) => {
  const timestamp = formatAskAiMessageTime(message.createdAt, locale);
  const generated = parseAskAiGeneratedNote(message);
  const retrieved = parseAskAiRetrieveNotes(message);
  if (retrieved) {
    return <AskAiRetrieveResults payload={retrieved} timestamp={timestamp} />;
  }
  if (generated?.isDraft) {
    return (
      <AskAiNoteDraftCard
        payload={generated}
        savedNote={savedById.get(generated.note.id)}
        timestamp={timestamp}
      />
    );
  }
  if (generated || message.noteId || message.type === "generated-note") {
    return (
      <View className="self-start" style={{ maxWidth: "90%" }}>
        <AskAiNoteChip
          noteId={message.noteId ?? generated?.note.id ?? ""}
          title={generated?.title || titleFromToolContent(message.content)}
          timestamp={timestamp}
        />
      </View>
    );
  }
  const isUser = message.role === "user";
  return (
    <Bubble
      align={isUser ? "right" : "left"}
      isVoice={isUser && message.toolName === ASK_AI_VOICE_SOURCE}
      timestamp={timestamp}
    >
      {isUser ? (
        <AskAiCommandMessageText
          content={message.content}
          className="text-primary-foreground"
        />
      ) : (
        <Typography className="text-foreground">
          {message.role === "assistant"
            ? stripThinkTags(message.content)
            : message.content}
        </Typography>
      )}
    </Bubble>
  );
};

const invertStyle = {
  transform: [{ scaleY: -1 as const }],
  alignSelf: "stretch" as const,
  width: "100%" as const,
};

export const AskAiMessageList = ({
  messages,
  draftAssistant,
  status,
}: {
  messages: AiChatMessage[];
  draftAssistant: string;
  status: "idle" | "thinking" | "creating_note";
}) => {
  const kindFilter = useAskAiChatFilterStore((state) => state.kindFilter);
  const dateFilter = useAskAiChatFilterStore((state) => state.dateFilter);
  const { colorScheme } = useColorScheme();
  const { locale } = useLocaleContext();
  const showThinking = status === "thinking";
  const showCreating = status === "creating_note";
  const generatedIds = useMemo(() => {
    const ids: string[] = [];
    const seen = new Set<string>();
    for (const message of messages) {
      const generated = parseAskAiGeneratedNote(message);
      if (!generated || seen.has(generated.note.id)) continue;
      seen.add(generated.note.id);
      ids.push(generated.note.id);
    }
    return ids;
  }, [messages]);
  const { useFetchNotesByIdsWithThoughtsQuery } =
    useControllers().notesAndThoughts;
  const { data, isFetched } = useFetchNotesByIdsWithThoughtsQuery(
    generatedIds,
    {
      enabled: generatedIds.length > 0,
    }
  );
  const savedById = useMemo(() => {
    const parsed = parseNoteAndThoughts(data) ?? [];
    return new Map(
      parsed.map((note) => [
        note.id,
        {
          title: note.title,
          thoughts: note.thoughts as Thought[],
          showTitles: note.showTitles,
        },
      ])
    );
  }, [data]);
  const savedNoteIds = useMemo(() => new Set(savedById.keys()), [savedById]);
  const needsSavedLookup = kindFilter === "saved" || kindFilter === "draft";
  const visible = useMemo(
    () =>
      messages.filter(
        (message) =>
          isVisibleAskAiMessage(message) &&
          matchesAskAiFilters(
            message,
            needsSavedLookup && generatedIds.length > 0 && !isFetched
              ? "all"
              : kindFilter,
            dateFilter,
            savedNoteIds
          )
      ),
    [
      dateFilter,
      generatedIds.length,
      isFetched,
      kindFilter,
      messages,
      needsSavedLookup,
      savedNoteIds,
    ]
  );

  return (
    <ScrollView
      className="flex-1"
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="none"
      automaticallyAdjustKeyboardInsets={false}
      automaticallyAdjustContentInsets={false}
      style={invertStyle}
    >
      <View className="gap-3 px-3 py-3">
        {showThinking && !draftAssistant ? (
          <View style={invertStyle} collapsable={false}>
            <Typography
              variant="muted"
              className="self-start px-1"
              style={{ color: hsl("muted-foreground", colorScheme) }}
            >
              {askAiThinkingLabel()}
            </Typography>
          </View>
        ) : null}

        {showThinking && draftAssistant ? (
          <View style={invertStyle} collapsable={false}>
            <Bubble align="left">
              <Typography className="text-foreground">
                {stripThinkTags(draftAssistant)}
              </Typography>
            </Bubble>
          </View>
        ) : null}

        {showCreating ? (
          <View style={invertStyle} collapsable={false}>
            <Typography variant="muted" className="self-start px-1">
              {askAiCreatingNoteLabel()}
            </Typography>
          </View>
        ) : null}

        {[...visible].reverse().map((message) => (
          <View key={message.id} style={invertStyle} collapsable={false}>
            <MessageRow
              message={message}
              locale={locale}
              savedById={savedById}
            />
          </View>
        ))}
      </View>
    </ScrollView>
  );
};
