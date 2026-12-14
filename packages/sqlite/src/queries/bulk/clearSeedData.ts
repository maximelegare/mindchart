import { and, eq, like, sql } from "drizzle-orm";
import { FolderTable, NoteTable, ThoughtTable } from "../../schema.root";
import { deleteOrphanedContent } from "../thoughtContent/typedContent";
import {
  DB,
  runRawSqliteTransaction,
} from "../../utils/initialize/getOPDatabase";

/**
 * Removes seeded notes, thoughts, and nested folders.
 * Areas (root folders) are always kept, even if they were created by seed.
 */
export async function clearSeedDataQuery(db: DB) {
  await runRawSqliteTransaction(async () => {
    await db.run(sql`
      DELETE FROM thought_fts
      WHERE id IN (SELECT id FROM thought WHERE is_seed = 1)
         OR id IN (
           SELECT thought.id FROM thought
           INNER JOIN note ON note.id = thought.note_id
           WHERE note.is_seed = 1
         )
    `);
    await db.delete(ThoughtTable).where(eq(ThoughtTable.isSeed, true));
    await db.delete(NoteTable).where(eq(NoteTable.isSeed, true));
    await deleteOrphanedContent(db);
    await db
      .delete(FolderTable)
      .where(and(eq(FolderTable.isSeed, true), like(FolderTable.path, "/%/%")));
  });
}
