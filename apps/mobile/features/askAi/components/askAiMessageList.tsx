import React, { useCallback, useMemo, useRef } from "react";
import {
  View,
  type NativeScrollEvent,
  type NativeSyntheticEvent,
} from "react-native";
import Svg, { Path } from "react-native-svg";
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
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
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

const USER_BUBBLE_COLOR = "hsl(0, 0%, 18%)";
const USER_BUBBLE_TAIL_WIDTH = 12;
const USER_BUBBLE_TAIL_HEIGHT = 14;
const USER_BUBBLE_TAIL_OVERLAP = 6;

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
  const isUser = align === "right";

  return (
    <View
      className={`max-w-[90%] ${isUser ? "self-end" : "self-start"}`}
      style={isUser ? { paddingRight: USER_BUBBLE_TAIL_WIDTH } : undefined}
    >
      <View style={{ maxWidth: "100%" }}>
        <View
          className={isUser ? "rounded-2xl px-3 pt-2 pb-1.5" : undefined}
          style={
            isUser
              ? {
                  backgroundColor: USER_BUBBLE_COLOR,
                  borderTopRightRadius: 0,
                  maxWidth: "100%",
                }
              : { maxWidth: "100%" }
          }
        >
          {isVoice ? (
            <View style={{ maxWidth: "100%", paddingRight: 16 }}>
              {children}
              <View className="absolute top-0 right-0">
                <Icon name="mic" size={12} color="primary-foreground" />
              </View>
            </View>
          ) : (
            children
          )}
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
        {isUser ? (
          <Svg
            width={USER_BUBBLE_TAIL_WIDTH + USER_BUBBLE_TAIL_OVERLAP}
            height={USER_BUBBLE_TAIL_HEIGHT}
            style={{
              position: "absolute",
              top: 0,
              right: -USER_BUBBLE_TAIL_WIDTH,
            }}
          >
            <Path
              d={`M0 0 L${USER_BUBBLE_TAIL_OVERLAP + USER_BUBBLE_TAIL_WIDTH - 3} 0 Q${USER_BUBBLE_TAIL_OVERLAP + USER_BUBBLE_TAIL_WIDTH} 0 ${USER_BUBBLE_TAIL_OVERLAP + USER_BUBBLE_TAIL_WIDTH - 1.5} 3 L${USER_BUBBLE_TAIL_OVERLAP} ${USER_BUBBLE_TAIL_HEIGHT} L0 ${USER_BUBBLE_TAIL_HEIGHT} Z`}
              fill={USER_BUBBLE_COLOR}
            />
          </Svg>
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
  isLast,
}: {
  message: AiChatMessage;
  locale?: string;
  savedById: Map<string, SavedNotePreview>;
  isLast: boolean;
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
        liftOnFocus={isLast}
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

const isUserSide = (item?: AskAiListItem | null) =>
  Boolean(item && item.kind === "message" && item.message.role === "user");

const ItemSeparator = ({
  leadingItem,
  trailingItem,
}: {
  leadingItem?: AskAiListItem | null;
  trailingItem?: AskAiListItem | null;
}) => (
  <View
    style={{
      height: isUserSide(leadingItem) !== isUserSide(trailingItem) ? 32 : 12,
    }}
  />
);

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

  const lastItemId = listData[listData.length - 1]?.id;
  const extraData = useMemo(
    () => ({ colorScheme, locale, savedById, lastItemId }),
    [colorScheme, lastItemId, locale, savedById]
  );
  const { noteEditorLift } = useAskAiEditorChrome();
  const listRef = useRef<FlashListRef<AskAiListItem>>(null);
  const pinnedToBottom = useSharedValue(1);
  const shiftOnOpen = useSharedValue(1);
  const scrollToEndIfPinned = useCallback((shouldShift: boolean) => {
    if (!shouldShift) return;
    listRef.current?.scrollToEnd({ animated: false });
  }, []);
  const scrollToEnd = useCallback(() => {
    listRef.current?.scrollToEnd({ animated: true });
  }, []);
  useAnimatedReaction(
    () => keyboardOverlap.value,
    (value, previous) => {
      if ((previous ?? 0) <= 0 && value > 0) {
        shiftOnOpen.value = pinnedToBottom.value;
        runOnJS(scrollToEndIfPinned)(shiftOnOpen.value === 1);
      }
    }
  );
  useAnimatedReaction(
    () => noteEditorLift.value,
    (value, previous) => {
      if ((previous ?? 0) === 0 && value === 1) {
        runOnJS(scrollToEnd)();
      }
    }
  );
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
          isLast={item.id === lastItemId}
        />
      );
    },
    [colorScheme, lastItemId, locale, savedById]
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
            styles.content.paddingVertical + ASK_AI_CHAT_COMPOSER_GAP,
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
