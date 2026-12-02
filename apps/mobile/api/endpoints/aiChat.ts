import {
  deleteAllAiChatMessagesQuery,
  getAllAiChatMessagesQuery,
  getOPDatabase,
  insertAiChatMessageQuery,
} from "@repo/sqlite";
import type { AiChatMessage } from "@repo/zod-schemas";

export const getAllAiChatMessages = async () => {
  const db = getOPDatabase();
  return await getAllAiChatMessagesQuery(db);
};

export const insertAiChatMessage = async (
  data: Omit<AiChatMessage, "position" | "createdAt" | "type"> &
    Partial<Pick<AiChatMessage, "position" | "createdAt" | "type">>
) => {
  const db = getOPDatabase();
  return await insertAiChatMessageQuery(db, data);
};

export const deleteAllAiChatMessages = async () => {
  const db = getOPDatabase();
  await deleteAllAiChatMessagesQuery(db);
};
