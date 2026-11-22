import { sql } from "drizzle-orm";
import { AiChatMessageTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";

export const getNextAiChatMessagePositionQuery = async (db: DB) => {
  const [row] = await db
    .select({
      maxPosition: sql<number | null>`max(${AiChatMessageTable.position})`,
    })
    .from(AiChatMessageTable);
  return (row?.maxPosition ?? -1) + 1;
};
