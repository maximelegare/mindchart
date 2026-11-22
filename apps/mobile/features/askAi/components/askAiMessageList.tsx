import React, { useEffect, useRef } from "react";
import { ScrollView, View } from "react-native";
import type { AiChatMessage } from "@repo/zod-schemas";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { stripThinkTags } from "@/features/llama/utils/sanitizeLlamaMessages";
import { AskAiNoteChip } from "./askAiNoteChip";
import {
  askAiCreatingNoteLabel,
  askAiThinkingLabel,
} from "../labels/askAiLabels";

const titleFromToolContent = (content: string) => {
  try {
    const parsed = JSON.parse(content) as { title?: unknown };
    return typeof parsed.title === "string" ? parsed.title : "Note";
  } catch {
    return "Note";
  }
};

export const isVisibleAskAiMessage = (message: AiChatMessage) => {
  if (message.role === "user") return true;
  if (message.role === "assistant" && stripThinkTags(message.content))
    return true;
  if (message.role === "tool" && message.noteId) return true;
  return false;
};

const Bubble = ({
  align,
  children,
}: {
  align: "left" | "right";
  children: React.ReactNode;
}) => {
  const { colorScheme } = useColorScheme();
  const isUser = align === "right";
  return (
    <View
      className={`max-w-[85%] rounded-2xl px-3 py-2 ${
        isUser ? "self-end" : "self-start"
      }`}
      style={{
        backgroundColor: isUser
          ? hsl("primary", colorScheme)
          : hsl("muted", colorScheme),
      }}
    >
      {children}
    </View>
  );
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
  const scrollRef = useRef<ScrollView>(null);
  const visible = messages.filter(isVisibleAskAiMessage);
  const { colorScheme } = useColorScheme();

  useEffect(() => {
    scrollRef.current?.scrollToEnd({ animated: true });
  }, [visible.length, draftAssistant, status]);

  return (
    <ScrollView
      ref={scrollRef}
      className="flex-1"
      keyboardShouldPersistTaps="handled"
      onContentSizeChange={() =>
        scrollRef.current?.scrollToEnd({ animated: true })
      }
    >
      <View className="gap-3 px-3 py-3">
        {visible.map((message) => {
          if (message.role === "tool" && message.noteId) {
            return (
              <AskAiNoteChip
                key={message.id}
                noteId={message.noteId}
                title={titleFromToolContent(message.content)}
              />
            );
          }
          const isUser = message.role === "user";
          return (
            <Bubble key={message.id} align={isUser ? "right" : "left"}>
              <Typography
                className={
                  isUser ? "text-primary-foreground" : "text-foreground"
                }
              >
                {message.role === "assistant"
                  ? stripThinkTags(message.content)
                  : message.content}
              </Typography>
            </Bubble>
          );
        })}

        {status === "creating_note" ? (
          <Typography variant="muted" className="self-start px-1">
            {askAiCreatingNoteLabel()}
          </Typography>
        ) : null}

        {status === "thinking" && draftAssistant ? (
          <Bubble align="left">
            <Typography className="text-foreground">
              {stripThinkTags(draftAssistant)}
            </Typography>
          </Bubble>
        ) : null}

        {status === "thinking" && !draftAssistant ? (
          <Typography
            variant="muted"
            className="self-start px-1"
            style={{ color: hsl("muted-foreground", colorScheme) }}
          >
            {askAiThinkingLabel()}
          </Typography>
        ) : null}
      </View>
    </ScrollView>
  );
};
