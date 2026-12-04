import type { RNLlamaOAICompatibleMessage, ToolCall } from "llama.rn";

type LlamaChatMessage = RNLlamaOAICompatibleMessage & {
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
};

const asString = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;

const stripTaggedBlocks = (text: string, tag: string) =>
  text
    .replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*?<\\/${tag}>`, "gi"), "")
    .replace(new RegExp(`<\\/?${tag}\\b[^>]*\\/?>`, "gi"), "")
    .replace(new RegExp(`<${tag}\\b[^>]*>[\\s\\S]*$`, "gi"), "");

export const stripThinkTags = (text: string) =>
  stripTaggedBlocks(
    stripTaggedBlocks(stripTaggedBlocks(text, "think"), "tool_call"),
    "tool_response"
  ).trim();

export const sanitizeToolCalls = (
  calls: ToolCall[] | null | undefined
): ToolCall[] | undefined => {
  if (!calls?.length) return undefined;
  const next = calls.flatMap((call, index) => {
    const name = asString(call.function?.name).trim();
    if (!name) return [];
    const id = asString(call.id).trim() || `call_${index}`;
    return [
      {
        type: "function" as const,
        id,
        function: {
          name,
          arguments: asString(call.function?.arguments, "{}") || "{}",
        },
      },
    ];
  });
  return next.length > 0 ? next : undefined;
};

const stripNulls = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(stripNulls);
  if (value && typeof value === "object") {
    const next: Record<string, unknown> = {};
    for (const [key, nested] of Object.entries(value)) {
      if (nested === null || nested === undefined) continue;
      next[key] = stripNulls(nested);
    }
    return next;
  }
  return value;
};

export const sanitizeLlamaMessages = (
  messages: LlamaChatMessage[]
): RNLlamaOAICompatibleMessage[] => {
  const sanitized = messages.map((message) => {
    const content =
      typeof message.content === "string"
        ? stripThinkTags(message.content)
        : Array.isArray(message.content)
          ? message.content
          : "";
    const payload: Record<string, unknown> = {
      role: asString(message.role, "user"),
      content,
    };
    const toolCallId = asString(message.tool_call_id).trim();
    if (toolCallId) payload.tool_call_id = toolCallId;
    const name = asString((message as { name?: unknown }).name).trim();
    if (name) payload.name = name;
    const toolCalls = sanitizeToolCalls(message.tool_calls);
    if (toolCalls) payload.tool_calls = toolCalls;
    return payload;
  });
  return stripNulls(sanitized) as RNLlamaOAICompatibleMessage[];
};
