import { getOPDatabase, insertPendingEmbeddingsQuery } from "@repo/sqlite";

import {
  Embedding,
  Folder,
  FolderEmbedding,
  Note,
  Thought,
  TitleContentEmbedding,
} from "@repo/zod-schemas";

import {
  deleteEmbeddingsByThoughtIds,
  fetchPendingEmbeddings,
  insertEmbeddings,
  updateEmbeddings,
  upsertTitleContentEmbeddings,
  upsertFolderEmbeddings,
} from "@/api/endpoints/embeddings";
import { REACT_QUERY_KEYS } from "../endpoints/KEYS";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useGenerateLocalEmbeddingsService } from "../../features/embeddings/services/useGenerateLocalEmbeddingService";
import { invalidateNotesAndThoughtsQueries } from "../utils/invalidateNotesAndThoughtsQueries";
import { updateSyncGraphData } from "../endpoints/graph";

const markGraphDirty = async (
  queryClient: ReturnType<typeof useQueryClient>
) => {
  await updateSyncGraphData(true);
  await queryClient.invalidateQueries({
    queryKey: [REACT_QUERY_KEYS.fetchSyncGraph],
  });
};

export const useEmbeddingsController = () => {
  const useFetchPendingEmbeddings = async () => await fetchPendingEmbeddings();

  const insertPendingEmbeddings = async (data: Array<Thought>) =>
    await insertPendingEmbeddingsQuery(getOPDatabase(), data);

  const useInsertEmbeddingsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof insertEmbeddings>>,
      Error,
      { data: Embedding[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.insertEmbeddings],
      mutationFn: ({ data }) => insertEmbeddings(data),
      onSuccess: async () => {
        // Category graph reads thoughts-with-embeddings; note insert often
        // refetches before embedding rows exist, so refresh again here.
        await invalidateNotesAndThoughtsQueries(queryClient);
        await markGraphDirty(queryClient);
      },
    });
  };

  const useGenerateLocalEmbeddingsMutation = () => {
    const { generateEmbeddings } = useGenerateLocalEmbeddingsService();

    return useMutation<
      Awaited<ReturnType<typeof generateEmbeddings>>,
      Error,
      { thoughts?: Thought[]; notes?: Note[]; folders?: Folder[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.generateLocalEmbeddings],
      mutationFn: async ({ thoughts, notes, folders }) => {
        try {
          return await generateEmbeddings({ thoughts, notes, folders });
        } catch (error) {
          console.warn("Embeddings skipped:", error);
          return { thoughts: [], titles: [], folders: [] };
        }
      },
    });
  };

  const useUpsertTitleContentEmbeddingsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof upsertTitleContentEmbeddings>>,
      Error,
      { data: TitleContentEmbedding[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.upsertTitleContentEmbeddings],
      mutationFn: ({ data }) => upsertTitleContentEmbeddings(data),
      onSuccess: async () => {
        await invalidateNotesAndThoughtsQueries(queryClient);
        await markGraphDirty(queryClient);
      },
    });
  };

  const useUpsertFolderEmbeddingsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof upsertFolderEmbeddings>>,
      Error,
      { data: FolderEmbedding[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.upsertFolderEmbeddings],
      mutationFn: ({ data }) => upsertFolderEmbeddings(data),
      onSuccess: async () => {
        await invalidateNotesAndThoughtsQueries(queryClient);
        await markGraphDirty(queryClient);
      },
    });
  };

  const useUpdateEmbeddingsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof updateEmbeddings>>,
      Error,
      { data: Embedding[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.updateEmbeddings],
      mutationFn: ({ data }) => updateEmbeddings(data),
      onSuccess: async () => {
        await invalidateNotesAndThoughtsQueries(queryClient);
        await markGraphDirty(queryClient);
      },
    });
  };

  const useDeleteEmbeddingsByThoughtIdsMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof deleteEmbeddingsByThoughtIds>>,
      Error,
      { thoughtIds: string[] }
    >({
      mutationKey: [REACT_QUERY_KEYS.deleteEmbeddingsByThoughtIds],
      mutationFn: ({ thoughtIds }) => deleteEmbeddingsByThoughtIds(thoughtIds),
      onSuccess: async () => {
        await invalidateNotesAndThoughtsQueries(queryClient);
        await markGraphDirty(queryClient);
      },
    });
  };

  return {
    useFetchPendingEmbeddings,
    useUpdateEmbeddingsMutation,
    useDeleteEmbeddingsByThoughtIdsMutation,
    insertPendingEmbeddings,
    useGenerateLocalEmbeddingsMutation,
    useInsertEmbeddingsMutation,
    useUpsertTitleContentEmbeddingsMutation,
    useUpsertFolderEmbeddingsMutation,
  };
};
