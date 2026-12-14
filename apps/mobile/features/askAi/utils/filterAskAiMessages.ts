import type { AiChatMessage } from "@repo/zod-schemas";
import { stripThinkTags } from "@/features/llama/utils/sanitizeLlamaMessages";
import type {
  AskAiDateFilter,
  AskAiKindFilter,
} from "../context/askAiChatFilterStore";
import { askAiMessageDayKey } from "./formatMessageTime";
import {
  askAiGeneratedNoteId,
  isAskAiNoteMessage,
} from "./parseAskAiGeneratedNote";

export const isVisibleAskAiMessage = (message: AiChatMessage) => {
  if (message.type === "generated-note" || isAskAiNoteMessage(message))
    return true;
  if (message.role === "user") return true;
  if (message.role === "assistant" && stripThinkTags(message.content))
    return true;
  if (message.role === "tool" && message.toolName === "retrieve_notes")
    return true;
  if (message.role === "tool" && message.toolName === "create_note")
    return true;
  return false;
};

export const askAiMessageType = (
  message: AiChatMessage
): "message" | "generated-note" =>
  message.type === "generated-note" || isAskAiNoteMessage(message)
    ? "generated-note"
    : "message";

export const matchesAskAiFilters = (
  message: AiChatMessage,
  kindFilter: AskAiKindFilter,
  dateFilter: AskAiDateFilter,
  savedNoteIds: Set<string>
) => {
  if (kindFilter === "generated-note") {
    if (askAiMessageType(message) !== "generated-note") return false;
  } else if (kindFilter === "saved" || kindFilter === "draft") {
    if (askAiMessageType(message) !== "generated-note") return false;
    const noteId = askAiGeneratedNoteId(message);
    const saved = Boolean(noteId && savedNoteIds.has(noteId));
    if (kindFilter === "saved" && !saved) return false;
    if (kindFilter === "draft" && saved) return false;
  }
  if (
    dateFilter !== "all" &&
    askAiMessageDayKey(message.createdAt) !== dateFilter
  ) {
    return false;
  }
  return true;
};
