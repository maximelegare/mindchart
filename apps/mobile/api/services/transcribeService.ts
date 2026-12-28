import { useCallback } from "react";
import { useWhisperService } from "@/features/whisper/services/whisperService";

export type TranscribeServiceInput = {
  audioUri: string;
};

export const useTranscribeService = () => {
  const { transcribeLocal } = useWhisperService();

  const transcribeService = useCallback(
    async ({ audioUri }: TranscribeServiceInput): Promise<string> => {
      return transcribeLocal(audioUri);
    },
    [transcribeLocal]
  );

  return { transcribeService };
};
