import type { AiChatMessage, AiChatToolCall } from "@repo/zod-schemas";
import type { ToolCall } from "llama.rn";
import type { LlamaChatMessage } from "@/features/llama/hooks/useLlamaChat";
import {
  sanitizeToolCalls as sanitizeLlamaToolCalls,
  stripThinkTags,
} from "@/features/llama/utils/sanitizeLlamaMessages";
import { ASK_AI_SYSTEM_PROMPT } from "../data/systemPrompt";

/** Leave room in the 4096 chat context for tools, template, and generation. */
const MAX_HISTORY_CHARS = 6000;
const MAX_USER_CHARS = 10000;

const compactToolContent = (toolName: string, content: string) => {
  if (toolName === "retrieve_notes") {
    try {
      const parsed = JSON.parse(content) as {
        ok?: unknown;
        matches?: unknown;
        folders?: unknown;
        error?: unknown;
      };
      const matches = Array.isArray(parsed.matches)
        ? parsed.matches.slice(0, 8).map((item) => {
            if (!item || typeof item !== "object" || Array.isArray(item)) {
              return item;
            }
            const match = item as Record<string, unknown>;
            const text =
              typeof match.text === "string" && match.text.length > 400
                ? `${match.text.slice(0, 400).trimEnd()}…`
                : match.text;
            return { ...match, text };
          })
        : [];
      const folders = Array.isArray(parsed.folders)
        ? parsed.folders.slice(0, 8).map((item) => {
            if (!item || typeof item !== "object" || Array.isArray(item)) {
              return item;
            }
            const folder = item as Record<string, unknown>;
            return {
              folderId: folder.folderId,
              label: folder.label,
              score: folder.score,
            };
          })
        : [];
      return JSON.stringify({
        ok: parsed.ok === true,
        error: typeof parsed.error === "string" ? parsed.error : undefined,
        matches,
        folders,
      });
    } catch {
      return content;
    }
  }
  if (toolName !== "create_note") return content;
  try {
    const parsed = JSON.parse(content) as {
      ok?: unknown;
      title?: unknown;
    };
    return JSON.stringify({
      ok: parsed.ok === true,
      title: typeof parsed.title === "string" ? parsed.title : "",
    });
  } catch {
    return content;
  }
};

const compactCreateNoteArguments = (raw: string) => {
  try {
    const parsed = JSON.parse(raw) as { title?: unknown };
    return JSON.stringify({
      title: typeof parsed.title === "string" ? parsed.title : "",
    });
  } catch {
    return "{}";
  }
};

const compactAssistantToolCalls = (
  calls: ToolCall[] | undefined
): ToolCall[] | undefined => {
  if (!calls?.length) return calls;
  return calls.map((call) => {
    if (call.function.name !== "create_note") return call;
    return {
      ...call,
      function: {
        ...call.function,
        arguments: compactCreateNoteArguments(call.function.arguments),
      },
    };
  });
};

const messageChars = (message: LlamaChatMessage) => {
  const content = typeof message.content === "string" ? message.content : "";
  const toolCalls = message.tool_calls
    ? JSON.stringify(message.tool_calls)
    : "";
  return content.length + toolCalls.length;
};

const windowHistory = (messages: LlamaChatMessage[]): LlamaChatMessage[] => {
  const kept: LlamaChatMessage[] = [];
  let used = 0;
  for (let index = messages.length - 1; index >= 0; index -= 1) {
    const message = messages[index];
    const size = messageChars(message);
    if (kept.length > 0 && used + size > MAX_HISTORY_CHARS) break;
    kept.unshift(message);
    used += size;
  }
  while (kept[0]?.role === "tool") kept.shift();
  return kept;
};

const clipUserContent = (content: string) =>
  content.length > MAX_USER_CHARS
    ? `${content.slice(0, MAX_USER_CHARS)}\n…`
    : content;

export const sanitizeToolCalls = (
  calls: AiChatToolCall[] | ToolCall[] | null | undefined
) => sanitizeLlamaToolCalls(calls as ToolCall[] | null | undefined);

export const toLlamaMessages = (
  history: AiChatMessage[]
): LlamaChatMessage[] => {
  const rest: LlamaChatMessage[] = [];

  for (const row of history) {
    if (row.role === "system") continue;
    const rawContent = typeof row.content === "string" ? row.content : "";
    const content =
      row.role === "assistant" ? stripThinkTags(rawContent) : rawContent;

    if (row.role === "tool") {
      const toolCallId =
        typeof row.toolCallId === "string" ? row.toolCallId.trim() : "";
      const name = typeof row.toolName === "string" ? row.toolName.trim() : "";
      rest.push({
        role: "tool",
        content: compactToolContent(name, content),
        ...(toolCallId ? { tool_call_id: toolCallId } : {}),
        ...(name ? { name } : {}),
      });
      continue;
    }

    if (row.role === "assistant") {
      const toolCalls = compactAssistantToolCalls(
        sanitizeToolCalls(row.toolCalls)
      );
      rest.push({
        role: "assistant",
        content,
        ...(toolCalls ? { tool_calls: toolCalls } : {}),
      });
      continue;
    }

    rest.push({
      role: "user",
      content: clipUserContent(content),
    });
  }

  return [
    { role: "system", content: ASK_AI_SYSTEM_PROMPT },
    ...windowHistory(rest),
  ];
};
