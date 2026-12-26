import { inArray } from "drizzle-orm";
import { DB } from "../../utils/initialize/getOPDatabase";
import {
  ThoughtTable,
  NoteTable,
  FolderTable,
  LocationTable,
  TextContentTable,
  ListItemContentTable,
  CheckboxContentTable,
} from "../../schema.root";
import { eq } from "drizzle-orm";
import { thoughtsJsonGroupArraySql } from "../thoughtContent/thoughtJson";
import {
  NoteTitleContentTable,
  ThoughtTitleContentTable,
} from "../titleContent/titleContentTables";

export const getNotesByIdsWithAssociatedThoughtsQuery = async (
  db: DB,
  ids: string[]
) => {
  const uniqueIds = Array.from(new Set(ids.filter(Boolean)));
  if (uniqueIds.length === 0) return [];

  try {
    return await db
      .select({
        note_id: NoteTable.id,
        note_title: NoteTitleContentTable.text,
        note_title_content_id: NoteTable.titleContentId,
        note_summary: NoteTable.summary,
        note_raw_text: NoteTable.rawText,
        note_created_at: NoteTable.createdAt,
        note_updated_at: NoteTable.updatedAt,
        note_last_viewed_at: NoteTable.lastViewedAt,
        note_show_titles: NoteTable.showTitles,
        note_is_seed: NoteTable.isSeed,
        note_feeling: NoteTable.feeling,
        location_id: NoteTable.locationId,
        location_name: LocationTable.name,
        folder_id: NoteTable.folderId,
        folder_label: FolderTable.label,
        thoughts_json: thoughtsJsonGroupArraySql.as("thoughts_json"),
      })
      .from(NoteTable)
      .leftJoin(ThoughtTable, eq(NoteTable.id, ThoughtTable.noteId))
      .leftJoin(
        TextContentTable,
        eq(TextContentTable.id, ThoughtTable.contentId)
      )
      .leftJoin(
        ListItemContentTable,
        eq(ListItemContentTable.id, ThoughtTable.contentId)
      )
      .leftJoin(
        CheckboxContentTable,
        eq(CheckboxContentTable.id, ThoughtTable.contentId)
      )
      .leftJoin(
        ThoughtTitleContentTable,
        eq(ThoughtTitleContentTable.id, ThoughtTable.titleContentId)
      )
      .leftJoin(
        NoteTitleContentTable,
        eq(NoteTitleContentTable.id, NoteTable.titleContentId)
      )
      .leftJoin(FolderTable, eq(NoteTable.folderId, FolderTable.id))
      .leftJoin(LocationTable, eq(NoteTable.locationId, LocationTable.id))
      .where(inArray(NoteTable.id, uniqueIds))
      .groupBy(NoteTable.id);
  } catch (error) {
    console.error("Database fetch error:", error);
    throw error;
  }
};
