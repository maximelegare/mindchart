import {
  deleteEmbeddingsByThoughtIdsQuery,
  getOPDatabase,
  getPendingEmbeddingsQuery,
  insertEmbeddingsQuery,
  insertPendingEmbeddingsQuery,
  updateEmbeddingsQuery,
  updateTitleContentEmbeddingsQuery,
  updateFolderEmbeddingsQuery,
} from "@repo/sqlite";

import {
  Embedding,
  Thought,
  TitleContentEmbedding,
  FolderEmbedding,
} from "@repo/zod-schemas";

export const fetchPendingEmbeddings = async () => {
  const db = getOPDatabase();
  return await getPendingEmbeddingsQuery(db);
};

export const insertPendingEmbeddings = async (data: Array<Thought>) => {
  const db = getOPDatabase();
  return await insertPendingEmbeddingsQuery(db, data);
};

export const insertEmbeddings = async (data: Embedding[]) => {
  const db = getOPDatabase();
  return await insertEmbeddingsQuery(db, data);
};

export const updateEmbeddings = async (data: Embedding[]) => {
  const db = getOPDatabase();
  return await updateEmbeddingsQuery(db, data);
};

export const upsertTitleContentEmbeddings = async (
  data: TitleContentEmbedding[]
) => {
  const db = getOPDatabase();
  return await updateTitleContentEmbeddingsQuery(db, data);
};

export const upsertFolderEmbeddings = async (data: FolderEmbedding[]) => {
  const db = getOPDatabase();
  return await updateFolderEmbeddingsQuery(db, data);
};

export const deleteEmbeddingsByThoughtIds = async (thoughtIds: string[]) => {
  const db = getOPDatabase();
  return await deleteEmbeddingsByThoughtIdsQuery(db, thoughtIds);
};
