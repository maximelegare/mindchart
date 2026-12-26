import {
  DB,
  runRawSqliteTransaction,
} from "../../utils/initialize/getOPDatabase";

import type {
  Embedding,
  Folder,
  Note,
  Thought,
  TitleContentEmbedding,
  FolderEmbedding,
} from "@repo/zod-schemas";
import { insertNoteQuery } from "../notes/insertNote";
import { insertThoughtsQuery } from "../thoughts/insertThoughts";
import { insertEmbeddingsQuery } from "../embeddings/insertEmbeddings";
import { insertFoldersQuery } from "../folders/insertFolders";
import { updateTitleContentEmbeddingsQuery } from "../titleContent/updateTitleContentEmbeddings";
import { updateFolderEmbeddingsQuery } from "../folders/updateFolderEmbeddings";

export async function seedDatabaseQuery(
  db: DB,
  data: {
    notes: Note[];
    thoughts: Thought[];
    embeddings: Embedding[];
    titleEmbeddings?: TitleContentEmbedding[];
    folderEmbeddings?: FolderEmbedding[];
    folders: Folder[];
  }
) {
  await runRawSqliteTransaction(async () => {
    await insertFoldersQuery(
      db,
      data.folders.map((folder) => ({ ...folder, isSeed: true }))
    );

    for (const note of data.notes) {
      await insertNoteQuery(db, { ...note, isSeed: true });
    }

    await insertThoughtsQuery(
      db,
      data.thoughts.map((thought) => ({ ...thought, isSeed: true }))
    );
    await insertEmbeddingsQuery(db, data.embeddings);
    if (data.titleEmbeddings?.length) {
      await updateTitleContentEmbeddingsQuery(db, data.titleEmbeddings);
    }
    if (data.folderEmbeddings?.length) {
      await updateFolderEmbeddingsQuery(db, data.folderEmbeddings);
    }
  });
}
