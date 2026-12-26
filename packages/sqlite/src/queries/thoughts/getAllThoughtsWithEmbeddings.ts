import { eq, sql } from "drizzle-orm";
import { assembleThought, type Thought } from "@repo/zod-schemas";
import {
  CheckboxContentTable,
  EmbeddingTable,
  FolderTable,
  ListItemContentTable,
  NoteTable,
  TextContentTable,
  ThoughtTable,
} from "../../schema.root";
import {
  NoteTitleContentTable,
  ThoughtTitleContentTable,
} from "../titleContent/titleContentTables";
import { type DB } from "../../utils/initialize/getOPDatabase";
import { decodeEmbedding } from "../embeddings/decodeEmbedding";

export type ThoughtWithRetrieveEmbeddings = Thought & {
  showTitles: boolean | null;
  noteTitle: string | null;
  embedding: Float32Array | null;
  titleEmbedding: Float32Array | null;
  noteTitleEmbedding: Float32Array | null;
};

export const getAllThoughtsWithEmbeddingsQuery = async (
  db: DB
): Promise<ThoughtWithRetrieveEmbeddings[]> => {
  try {
    const rows = await db
      .select({
        embeddingId: EmbeddingTable.id,
        thoughtId: ThoughtTable.id,
        titleContentId: ThoughtTable.titleContentId,
        title: ThoughtTitleContentTable.text,
        categoryId: ThoughtTable.categoryId,
        noteId: ThoughtTable.noteId,
        noteTitle: NoteTitleContentTable.text,
        semanticLabel: ThoughtTable.semanticLabel,
        type: ThoughtTable.type,
        contentId: ThoughtTable.contentId,
        contentText: sql<string>`COALESCE(
          ${TextContentTable.text},
          ${ListItemContentTable.text},
          ${CheckboxContentTable.text},
          ''
        )`,
        contentStyle: TextContentTable.style,
        checked: CheckboxContentTable.checked,
        folderId: NoteTable.folderId,
        folderLabel: FolderTable.label,
        folderPath: FolderTable.path,
        showTitles: NoteTable.showTitles,
        isSeed: ThoughtTable.isSeed,
        embedding: sql<Uint8Array | null>`${EmbeddingTable.embedding}`,
        titleEmbedding: ThoughtTitleContentTable.embedding,
        noteTitleEmbedding: NoteTitleContentTable.embedding,
        createdAt: ThoughtTable.createdAt,
      })
      .from(ThoughtTable)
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
      .leftJoin(EmbeddingTable, eq(EmbeddingTable.thoughtId, ThoughtTable.id))
      .innerJoin(NoteTable, eq(ThoughtTable.noteId, NoteTable.id))
      .leftJoin(
        NoteTitleContentTable,
        eq(NoteTitleContentTable.id, NoteTable.titleContentId)
      )
      .leftJoin(FolderTable, eq(NoteTable.folderId, FolderTable.id));

    return rows.map((row) => {
      const thought = assembleThought({
        id: row.thoughtId,
        thoughtId: row.thoughtId,
        titleContentId: row.titleContentId,
        title: row.title,
        categoryId: row.categoryId,
        noteId: row.noteId,
        semanticLabel: row.semanticLabel,
        type: row.type,
        contentId: row.contentId,
        contentText: row.contentText,
        contentStyle: row.contentStyle,
        checked: row.checked,
        folderId: row.folderId,
        folderLabel: row.folderLabel,
        folderPath: row.folderPath,
        isSeed: row.isSeed,
        createdAt: row.createdAt,
      });

      return {
        ...thought,
        showTitles: row.showTitles,
        noteTitle: row.noteTitle,
        embedding: decodeEmbedding(row.embedding),
        titleEmbedding: decodeEmbedding(row.titleEmbedding),
        noteTitleEmbedding: decodeEmbedding(row.noteTitleEmbedding),
      };
    });
  } catch (error) {
    console.error("Query failed:", error);
    return [];
  }
};
