import { asc } from "drizzle-orm";
import { AiChatMessageTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";
import { mapAiChatMessageRow } from "./mapAiChatMessage";

export const getAllAiChatMessagesQuery = async (db: DB) => {
  const rows = await db
    .select()
    .from(AiChatMessageTable)
    .orderBy(
      asc(AiChatMessageTable.position),
      asc(AiChatMessageTable.createdAt)
    );
  return rows.map(mapAiChatMessageRow);
};
