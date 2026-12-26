import { eq } from "drizzle-orm";
import { FolderTable } from "../../schema.root";
import type { DB } from "../../utils/initialize/getOPDatabase";

export type FolderEmbeddingSource = {
  id: string;
  text: string;
};

export const getFolderEmbeddingSourcesQuery = async (
  db: DB
): Promise<FolderEmbeddingSource[]> => {
  return db
    .select({
      id: FolderTable.id,
      text: FolderTable.label,
    })
    .from(FolderTable);
};

export const getPendingFolderEmbeddingsQuery = async (
  db: DB
): Promise<FolderEmbeddingSource[]> => {
  return db
    .select({
      id: FolderTable.id,
      text: FolderTable.label,
    })
    .from(FolderTable)
    .where(eq(FolderTable.embeddingStatus, "pending"));
};
