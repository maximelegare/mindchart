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
  PendingEmbeddingSchema,
  Thought,
  TitleContentEmbedding,
  FolderEmbedding,
} from "@repo/zod-schemas";

import { ClientOpenAIRoutes } from "@repo/constants";
import { z } from "zod";

export const fetchPendingEmbeddings = async () => {
  const db = getOPDatabase();
  return await getPendingEmbeddingsQuery(db);
};

export const insertPendingEmbeddings = async (data: Array<Thought>) => {
  const db = getOPDatabase();
  return await insertPendingEmbeddingsQuery(db, data);
};

type PendingEmbedding = z.infer<typeof PendingEmbeddingSchema>;

export const generateEmbeddings = async (body: Array<PendingEmbedding>) => {
  const response = await fetch(
    process.env.EXPO_PUBLIC_SERVER_HOST + ClientOpenAIRoutes.generateEmbeddings,
    {
      body: JSON.stringify(body),
      method: "post",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  return await response.json();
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
