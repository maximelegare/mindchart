import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { REACT_QUERY_KEYS, ReactQueryOptions } from "@/api/endpoints/KEYS";
import {
  deleteAllAiChatMessages,
  getAllAiChatMessages,
  insertAiChatMessage,
} from "@/api/endpoints/aiChat";
import type { AiChatMessage } from "@repo/zod-schemas";

export const useAiChatController = () => {
  const useFetchAiChatMessagesQuery = (options?: ReactQueryOptions) =>
    useQuery<Awaited<ReturnType<typeof getAllAiChatMessages>>>({
      queryKey: [REACT_QUERY_KEYS.fetchAiChatMessages],
      queryFn: getAllAiChatMessages,
      ...options,
    });

  const useInsertAiChatMessageMutation = () => {
    const queryClient = useQueryClient();
    return useMutation<
      Awaited<ReturnType<typeof insertAiChatMessage>>,
      Error,
      Omit<AiChatMessage, "position" | "createdAt" | "type"> &
        Partial<Pick<AiChatMessage, "position" | "createdAt" | "type">>
    >({
      mutationKey: [REACT_QUERY_KEYS.insertAiChatMessage],
      mutationFn: insertAiChatMessage,
      onSuccess: async (message) => {
        queryClient.setQueryData<AiChatMessage[]>(
          [REACT_QUERY_KEYS.fetchAiChatMessages],
          (previous) => [...(previous ?? []), message]
        );
      },
    });
  };

  const useDeleteAllAiChatMessagesMutation = () => {
    const queryClient = useQueryClient();
    return useMutation({
      mutationKey: [REACT_QUERY_KEYS.deleteAiChatMessages],
      mutationFn: deleteAllAiChatMessages,
      onSuccess: () => {
        queryClient.setQueryData<AiChatMessage[]>(
          [REACT_QUERY_KEYS.fetchAiChatMessages],
          []
        );
      },
    });
  };

  return {
    useFetchAiChatMessagesQuery,
    useInsertAiChatMessageMutation,
    useDeleteAllAiChatMessagesMutation,
  };
};
