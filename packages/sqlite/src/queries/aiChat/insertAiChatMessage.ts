import type { AiChatMessage } from "@repo/zod-schemas";
import { AiChatMessageTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";
import { getNextAiChatMessagePositionQuery } from "./getNextAiChatMessagePosition";
import { serializeAiChatToolCalls } from "./mapAiChatMessage";

export const insertAiChatMessageQuery = async (
  db: DB,
  data: Omit<AiChatMessage, "position" | "createdAt" | "type"> &
    Partial<Pick<AiChatMessage, "position" | "createdAt" | "type">>
): Promise<AiChatMessage> => {
  const position =
    data.position ?? (await getNextAiChatMessagePositionQuery(db));
  const createdAt = data.createdAt ?? new Date().toISOString();
  await db.insert(AiChatMessageTable).values({
    id: data.id,
    role: data.role,
    type: data.type ?? "message",
    content: data.content ?? "",
    toolCalls: serializeAiChatToolCalls(data.toolCalls),
    toolCallId: data.toolCallId ?? null,
    toolName: data.toolName ?? null,
    noteId: data.noteId ?? null,
    position,
    createdAt,
  });
  return {
    ...data,
    type: data.type ?? "message",
    content: data.content ?? "",
    position,
    createdAt,
  };
};
