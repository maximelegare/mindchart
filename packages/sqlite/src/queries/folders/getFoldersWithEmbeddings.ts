import { FolderTable } from "../../schema.root";
import type { DB } from "../../utils/initialize/getOPDatabase";
import { decodeEmbedding } from "../embeddings/decodeEmbedding";

export type FolderWithEmbedding = {
  id: string;
  path: string;
  label: string;
  color: string | null;
  icon: string | null;
  createdAt: string;
  embedding: Float32Array | null;
};

export const getFoldersWithEmbeddingsQuery = async (
  db: DB
): Promise<FolderWithEmbedding[]> => {
  const rows = await db
    .select({
      id: FolderTable.id,
      path: FolderTable.path,
      label: FolderTable.label,
      color: FolderTable.color,
      icon: FolderTable.icon,
      createdAt: FolderTable.createdAt,
      embedding: FolderTable.embedding,
    })
    .from(FolderTable);

  return rows.map((row) => ({
    id: row.id,
    path: row.path,
    label: row.label,
    color: row.color,
    icon: row.icon,
    createdAt: row.createdAt,
    embedding: decodeEmbedding(row.embedding),
  }));
};
