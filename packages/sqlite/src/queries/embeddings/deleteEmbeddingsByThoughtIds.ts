import { EmbeddingTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";
import { inArray } from "drizzle-orm";

export const deleteEmbeddingsByThoughtIdsQuery = async (
  db: DB,
  thoughtIds: string[]
) => {
  const validIds = Array.from(new Set(thoughtIds.filter(Boolean)));
  if (validIds.length === 0) {
    return { deletedCount: 0 };
  }

  const result = await db
    .delete(EmbeddingTable)
    .where(inArray(EmbeddingTable.thoughtId, validIds))
    .returning({ thoughtId: EmbeddingTable.thoughtId });

  return {
    deletedCount: result.length,
    deletedThoughtIds: result.map((row) => row.thoughtId),
  };
};
