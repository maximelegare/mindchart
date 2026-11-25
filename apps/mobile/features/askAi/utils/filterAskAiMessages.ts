import type { AiChatMessage } from "@repo/zod-schemas";
import { stripThinkTags } from "@/features/llama/utils/sanitizeLlamaMessages";
import type {
  AskAiDateFilter,
  AskAiTypeFilter,
} from "../context/askAiChatFilterStore";
import { askAiMessageDayKey } from "./formatMessageTime";
import { isAskAiNoteMessage } from "./parseAskAiGeneratedNote";

export const isVisibleAskAiMessage = (message: AiChatMessage) => {
  if (message.type === "generated-note" || isAskAiNoteMessage(message))
    return true;
  if (message.role === "user") return true;
  if (message.role === "assistant" && stripThinkTags(message.content))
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
  typeFilter: AskAiTypeFilter,
  dateFilter: AskAiDateFilter
) => {
  if (typeFilter !== "all" && askAiMessageType(message) !== typeFilter) {
    return false;
  }
  if (
    dateFilter !== "all" &&
    askAiMessageDayKey(message.createdAt) !== dateFilter
  ) {
    return false;
  }
  return true;
};
