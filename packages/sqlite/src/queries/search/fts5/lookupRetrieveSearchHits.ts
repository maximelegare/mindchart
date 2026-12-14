import { sql } from "drizzle-orm";
import {
  FolderTable,
  NoteTable,
  TitleContentTable,
} from "../../../schema.root";
import { NoteTitleContentTable } from "../../titleContent/titleContentTables";
import { DB } from "../../../utils/initialize/getOPDatabase";

const MIN_TOKEN_LEN = 2;

const extractRows = <T>(result: { rows?: unknown }): T[] => {
  const rows = result.rows as unknown;
  if (Array.isArray(rows)) return rows as T[];
  if (rows && typeof rows === "object" && "_array" in rows) {
    return (rows as { _array: T[] })._array;
  }
  return [];
};

export type RetrieveSearchHits = {
  thoughtIds: Set<string>;
  noteIds: Set<string>;
  folderIds: Set<string>;
};

export const lookupRetrieveSearchHitsQuery = async (
  db: DB,
  query: string
): Promise<RetrieveSearchHits> => {
  const thoughtIds = new Set<string>();
  const noteIds = new Set<string>();
  const folderIds = new Set<string>();
  const normalized = query.trim().toLowerCase();
  if (normalized.length < MIN_TOKEN_LEN) {
    return { thoughtIds, noteIds, folderIds };
  }

  const safeQuery = normalized.replace(/"/g, '""');
  const ftsMatch = `{title body semantic_label} : "${safeQuery}"*`;

  try {
    const thoughtResult = await db.run(sql`
      SELECT thought_fts.id as id, t.note_id as noteId
      FROM thought_fts
      JOIN thought t ON t.id = thought_fts.id
      WHERE thought_fts MATCH ${ftsMatch}
    `);
    for (const row of extractRows<{ id: string; noteId: string }>(
      thoughtResult
    )) {
      if (row.id) thoughtIds.add(row.id);
      if (row.noteId) noteIds.add(row.noteId);
    }
  } catch (error) {
    console.warn("retrieve FTS lookup failed:", error);
  }

  try {
    const noteResult = await db.run(sql`
      SELECT ${NoteTable.id} as noteId
      FROM ${NoteTable}
      LEFT JOIN ${TitleContentTable} AS note_title_content
        ON ${NoteTitleContentTable.id} = ${NoteTable.titleContentId}
      WHERE instr(lower(COALESCE(${NoteTitleContentTable.text}, '')), ${normalized}) > 0
    `);
    for (const row of extractRows<{ noteId: string }>(noteResult)) {
      if (row.noteId) noteIds.add(row.noteId);
    }
  } catch (error) {
    console.warn("retrieve note-title lookup failed:", error);
  }

  try {
    const folderResult = await db.run(sql`
      SELECT ${FolderTable.id} as folderId
      FROM ${FolderTable}
      WHERE instr(lower(${FolderTable.label}), ${normalized}) > 0
    `);
    for (const row of extractRows<{ folderId: string }>(folderResult)) {
      if (row.folderId) folderIds.add(row.folderId);
    }
  } catch (error) {
    console.warn("retrieve folder lookup failed:", error);
  }

  return { thoughtIds, noteIds, folderIds };
};
