import { eq } from "drizzle-orm";
import type { TitleContentEmbedding } from "@repo/zod-schemas";
import { TitleContentTable } from "../../schema.root";
import type { DB } from "../../utils/initialize/getOPDatabase";

export const updateTitleContentEmbeddingsQuery = async (
  db: DB,
  data: TitleContentEmbedding[]
) => {
  for (const row of data) {
    if (!row.embedding) continue;
    const floatArray = new Float32Array(row.embedding);
    await db
      .update(TitleContentTable)
      .set({
        embedding: floatArray,
        embeddingStatus: "completed",
      })
      .where(eq(TitleContentTable.id, row.titleContentId));
  }
};
