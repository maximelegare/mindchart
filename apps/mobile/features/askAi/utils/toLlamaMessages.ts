import type { AiChatMessage, AiChatToolCall } from "@repo/zod-schemas";
import type { ToolCall } from "llama.rn";
import type { LlamaChatMessage } from "@/features/llama/hooks/useLlamaChat";
import {
  sanitizeToolCalls as sanitizeLlamaToolCalls,
  stripThinkTags,
} from "@/features/llama/utils/sanitizeLlamaMessages";
import { ASK_AI_SYSTEM_PROMPT } from "../data/systemPrompt";

export const sanitizeToolCalls = (
  calls: AiChatToolCall[] | ToolCall[] | null | undefined
) => sanitizeLlamaToolCalls(calls as ToolCall[] | null | undefined);

export const toLlamaMessages = (
  history: AiChatMessage[]
): LlamaChatMessage[] => {
  const messages: LlamaChatMessage[] = [
    { role: "system", content: ASK_AI_SYSTEM_PROMPT },
  ];

  for (const row of history) {
    if (row.role === "system") continue;
    const rawContent = typeof row.content === "string" ? row.content : "";
    const content =
      row.role === "assistant" ? stripThinkTags(rawContent) : rawContent;

    if (row.role === "tool") {
      const toolCallId =
        typeof row.toolCallId === "string" ? row.toolCallId.trim() : "";
      const name = typeof row.toolName === "string" ? row.toolName.trim() : "";
      messages.push({
        role: "tool",
        content,
        ...(toolCallId ? { tool_call_id: toolCallId } : {}),
        ...(name ? { name } : {}),
      });
      continue;
    }

    if (row.role === "assistant") {
      const toolCalls = sanitizeToolCalls(row.toolCalls);
      messages.push({
        role: "assistant",
        content,
        ...(toolCalls ? { tool_calls: toolCalls } : {}),
      });
      continue;
    }

    messages.push({
      role: "user",
      content,
    });
  }

  return messages;
};
