import { Folder } from "@repo/zod-schemas";
import { FolderTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";

export const insertFoldersQuery = async (db: DB, data: Folder[]) => {
  for (const { id, path, label, color, createdAt } of data) {
    await db
      .insert(FolderTable)
      .values({
        id,
        path,
        label,
        color: color ?? null,
        createdAt: createdAt ?? new Date().toISOString(),
      })
      .onConflictDoNothing();
  }
};
