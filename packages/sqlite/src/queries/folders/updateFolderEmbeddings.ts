import { eq } from "drizzle-orm";
import type { FolderEmbedding } from "@repo/zod-schemas";
import { FolderTable } from "../../schema.root";
import type { DB } from "../../utils/initialize/getOPDatabase";

export const updateFolderEmbeddingsQuery = async (
  db: DB,
  data: FolderEmbedding[]
) => {
  for (const row of data) {
    if (!row.embedding) continue;
    const floatArray = new Float32Array(row.embedding);
    await db
      .update(FolderTable)
      .set({
        embedding: floatArray,
        embeddingStatus: "completed",
      })
      .where(eq(FolderTable.id, row.folderId));
  }
};
