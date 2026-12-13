import { eq } from "drizzle-orm";
import { ThoughtTable } from "../../schema.root";
import { type DB } from "../../utils/initialize/getOPDatabase";
import { ThoughtTitleContentTable } from "../titleContent/titleContentTables";

export const getAllThoughtsQuery = async (db: DB) => {
  try {
    return await db
      .select({
        thoughtId: ThoughtTable.id,
        noteId: ThoughtTable.noteId,
        titleContentId: ThoughtTable.titleContentId,
        title: ThoughtTitleContentTable.text,
        type: ThoughtTable.type,
        contentId: ThoughtTable.contentId,
        createdAt: ThoughtTable.createdAt,
      })
      .from(ThoughtTable)
      .leftJoin(
        ThoughtTitleContentTable,
        eq(ThoughtTitleContentTable.id, ThoughtTable.titleContentId)
      );
  } catch (error) {
    console.error(error);
  }
};
