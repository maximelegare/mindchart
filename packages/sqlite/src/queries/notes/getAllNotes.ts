import { eq } from "drizzle-orm";
import { FolderTable, NoteTable } from "../../schema.root";
import { NoteTitleContentTable } from "../titleContent/titleContentTables";
import { type DB } from "../../utils/initialize/getOPDatabase";

export const getAllNotesQuery = async (db: DB) => {
  try {
    return await db
      .select({
        id: NoteTable.id,
        titleContentId: NoteTable.titleContentId,
        title: NoteTitleContentTable.text,
        summary: NoteTable.summary,
        rawText: NoteTable.rawText,
        folder_id: NoteTable.folderId,
        folder_label: FolderTable.label,
        createdAt: NoteTable.createdAt,
        updatedAt: NoteTable.updatedAt,
        lastViewedAt: NoteTable.lastViewedAt,
      })
      .from(NoteTable)
      .leftJoin(
        NoteTitleContentTable,
        eq(NoteTitleContentTable.id, NoteTable.titleContentId)
      )
      .leftJoin(FolderTable, eq(NoteTable.folderId, FolderTable.id));
  } catch (error) {
    console.error(error);
  }
};
