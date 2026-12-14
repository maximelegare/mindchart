import { eq } from "drizzle-orm";
import { TitleContentTable } from "../../schema.root";
import type { DB } from "../../utils/initialize/getOPDatabase";

export type TitleEmbeddingSource = {
  id: string;
  text: string;
};

export const getTitleEmbeddingSourcesQuery = async (
  db: DB
): Promise<TitleEmbeddingSource[]> => {
  const rows = await db
    .select({
      id: TitleContentTable.id,
      text: TitleContentTable.text,
    })
    .from(TitleContentTable);
  return rows;
};

export const getPendingTitleEmbeddingsQuery = async (
  db: DB
): Promise<TitleEmbeddingSource[]> => {
  const rows = await db
    .select({
      id: TitleContentTable.id,
      text: TitleContentTable.text,
    })
    .from(TitleContentTable)
    .where(eq(TitleContentTable.embeddingStatus, "pending"));
  return rows;
};
