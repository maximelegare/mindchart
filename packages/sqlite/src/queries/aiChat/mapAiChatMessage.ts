import type { AiChatMessage, AiChatToolCall } from "@repo/zod-schemas";

type AiChatMessageRow = {
  id: string;
  role: string;
  type?: string | null;
  content: string;
  toolCalls: string | null;
  toolCallId: string | null;
  toolName: string | null;
  noteId: string | null;
  position: number;
  createdAt: string;
};

const parseToolCalls = (value: string | null): AiChatToolCall[] | null => {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as unknown;
    return Array.isArray(parsed) ? (parsed as AiChatToolCall[]) : null;
  } catch {
    return null;
  }
};

const mapMessageType = (value: string): AiChatMessage["type"] =>
  value === "generated-note" ? "generated-note" : "message";

export const mapAiChatMessageRow = (row: AiChatMessageRow): AiChatMessage => ({
  id: row.id,
  role: row.role as AiChatMessage["role"],
  type: mapMessageType(row.type ?? "message"),
  content: row.content ?? "",
  toolCalls: parseToolCalls(row.toolCalls),
  toolCallId: row.toolCallId ?? undefined,
  toolName: row.toolName ?? undefined,
  noteId: row.noteId ?? undefined,
  position: row.position,
  createdAt: row.createdAt,
});

export const serializeAiChatToolCalls = (
  toolCalls: AiChatMessage["toolCalls"]
) => (toolCalls?.length ? JSON.stringify(toolCalls) : null);
