import { AiChatMessageTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";

export const deleteAllAiChatMessagesQuery = async (db: DB) => {
  await db.delete(AiChatMessageTable);
};
