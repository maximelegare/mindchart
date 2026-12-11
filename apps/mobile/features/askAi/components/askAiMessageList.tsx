import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import {
  FlashList,
  type FlashListRef,
  type ListRenderItem,
} from "@shopify/flash-list";
import {
  runOnJS,
  type SharedValue,
  useAnimatedReaction,
  useSharedValue,
} from "react-native-reanimated";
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
import { ASK_AI_CHAT_COMPOSER_GAP } from "./askAiComposer";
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

type AskAiListItem =
  | { kind: "message"; id: string; message: AiChatMessage }
  | { kind: "thinking"; id: "thinking" }
  | { kind: "draft"; id: "draft"; content: string }
  | { kind: "creating"; id: "creating" };

const getItemType = (item: AskAiListItem) => {
  if (item.kind !== "message") return item.kind;
  const message = item.message;
  if (parseAskAiRetrieveNotes(message)) return "retrieve";
  const generated = parseAskAiGeneratedNote(message);
  if (generated?.isDraft) return "draft-card";
  if (generated || message.noteId || message.type === "generated-note") {
    return "note-chip";
  }
  return message.role === "user" ? "user" : "assistant";
};

const ItemSeparator = () => <View style={{ height: 12 }} />;

export const AskAiMessageList = ({
  messages,
  draftAssistant,
  status,
  keyboardOverlap,
}: {
  messages: AiChatMessage[];
  draftAssistant: string;
  status: "idle" | "thinking" | "creating_note";
  keyboardOverlap: SharedValue<number>;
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
  const listData = useMemo<AskAiListItem[]>(() => {
    const items: AskAiListItem[] = messages
      .filter(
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
      )
      .map((message) => ({
        kind: "message",
        id: message.id,
        message,
      }));

    if (showThinking && draftAssistant) {
      items.push({ kind: "draft", id: "draft", content: draftAssistant });
    } else if (showThinking) {
      items.push({ kind: "thinking", id: "thinking" });
    }
    if (showCreating) {
      items.push({ kind: "creating", id: "creating" });
    }

    return items;
  }, [
    dateFilter,
    draftAssistant,
    generatedIds.length,
    isFetched,
    kindFilter,
    messages,
    needsSavedLookup,
    savedNoteIds,
    showCreating,
    showThinking,
  ]);

  const extraData = useMemo(
    () => ({ colorScheme, locale, savedById }),
    [colorScheme, locale, savedById]
  );
  const listRef = useRef<FlashListRef<AskAiListItem>>(null);
  const pinnedToBottom = useSharedValue(1);
  const shiftOnOpen = useSharedValue(1);
  const [bottomInset, setBottomInset] = useState(0);
  const applyInset = useCallback((value: number, shouldShift: boolean) => {
    setBottomInset(value);
    if (value > 0 && shouldShift) {
      listRef.current?.scrollToEnd({ animated: false });
    }
  }, []);
  useAnimatedReaction(
    () => keyboardOverlap.value,
    (value, previous) => {
      if ((previous ?? 0) <= 0 && value > 0) {
        shiftOnOpen.value = pinnedToBottom.value;
      }
      runOnJS(applyInset)(value, shiftOnOpen.value === 1);
    }
  );
  useLayoutEffect(() => {
    if (bottomInset <= 0 || shiftOnOpen.value !== 1) return;
    listRef.current?.scrollToEnd({ animated: false });
  }, [bottomInset]);
  const onScroll = useCallback(
    (event: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } =
        event.nativeEvent;
      const distanceFromEnd =
        contentSize.height - layoutMeasurement.height - contentOffset.y;
      pinnedToBottom.value = distanceFromEnd <= 80 ? 1 : 0;
    },
    [pinnedToBottom]
  );
  const renderItem = useCallback<ListRenderItem<AskAiListItem>>(
    ({ item }) => {
      if (item.kind === "thinking") {
        return (
          <View>
            <Typography
              variant="muted"
              className="self-start px-1"
              style={{ color: hsl("muted-foreground", colorScheme) }}
            >
              {askAiThinkingLabel()}
            </Typography>
          </View>
        );
      }
      if (item.kind === "draft") {
        return (
          <Bubble align="left">
            <Typography className="text-foreground">
              {stripThinkTags(item.content)}
            </Typography>
          </Bubble>
        );
      }
      if (item.kind === "creating") {
        return (
          <View>
            <Typography variant="muted" className="self-start px-1">
              {askAiCreatingNoteLabel()}
            </Typography>
          </View>
        );
      }
      return (
        <MessageRow
          message={item.message}
          locale={locale}
          savedById={savedById}
        />
      );
    },
    [colorScheme, locale, savedById]
  );

  return (
    <FlashList
      ref={listRef}
      data={listData}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      getItemType={getItemType}
      extraData={extraData}
      ItemSeparatorComponent={ItemSeparator}
      keyboardShouldPersistTaps="always"
      keyboardDismissMode="none"
      automaticallyAdjustKeyboardInsets={false}
      automaticallyAdjustContentInsets={false}
      onScroll={onScroll}
      scrollEventThrottle={16}
      style={{ flex: 1 }}
      contentContainerStyle={[
        styles.content,
        {
          paddingBottom:
            styles.content.paddingVertical +
            ASK_AI_CHAT_COMPOSER_GAP +
            bottomInset,
        },
      ]}
      maintainVisibleContentPosition={{
        autoscrollToBottomThreshold: 0.2,
        animateAutoScrollToBottom: false,
        startRenderingFromBottom: true,
      }}
    />
  );
};

const styles = {
  content: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
};
