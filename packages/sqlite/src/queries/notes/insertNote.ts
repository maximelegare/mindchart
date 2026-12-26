import { NoteTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";
import { Note } from "@repo/zod-schemas";
import { writeTitleContent } from "../titleContent/writeTitleContent";

export const insertNoteQuery = async (db: DB, data: Note) => {
  try {
    await writeTitleContent(db, data);
    return await db.insert(NoteTable).values({
      id: data.id,
      titleContentId: data.titleContentId!,
      // Store plain text — historically this used JSON.stringify for array summaries.
      summary:
        typeof data.summary === "string"
          ? data.summary
          : JSON.stringify(data.summary ?? ""),
      rawText: data.rawText ?? "",
      folderId: data.folderId ?? null,
      feeling: data.feeling ?? null,
      locationId: data.locationId ?? null,
      createdAt: data.createdAt ?? new Date().toISOString(),
      updatedAt: data.updatedAt ?? new Date().toISOString(),
      lastViewedAt: data.lastViewedAt ?? null,
      showTitles: data.showTitles ?? false,
      isSeed: data.isSeed ?? false,
    });
  } catch (error) {
    console.error(error);
    throw error;
  }
};
