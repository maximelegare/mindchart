import { useMutation } from "@tanstack/react-query";
import { InferMutationOptions, REACT_QUERY_KEYS } from "../endpoints/KEYS";
import { transcribeService } from "../services/transcribeService";

export const useAIController = () => {
  const useTranscribeServiceMutation = (
    options?: Partial<InferMutationOptions<typeof transcribeService>>
  ) =>
    useMutation({
      mutationKey: [REACT_QUERY_KEYS.transcribeService],
      mutationFn: transcribeService,
      ...options,
    });

  return {
    useTranscribeServiceMutation,
  };
};
