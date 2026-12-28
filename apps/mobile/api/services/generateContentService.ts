import { useCallback } from "react";
import {
  GenerateLocalNoteResult,
  useLlamaService,
} from "@/features/llama/services/llamaService";

export type GenerateContentServiceInput = {
  transcript: string;
};

export const useGenerateContentService = () => {
  const { generateLocalNote } = useLlamaService();

  const generateContentService = useCallback(
    async ({
      transcript,
    }: GenerateContentServiceInput): Promise<GenerateLocalNoteResult> => {
      if (!transcript.trim()) {
        throw new Error("Transcript is required");
      }

      return generateLocalNote(transcript);
    },
    [generateLocalNote]
  );

  return { generateContentService };
};
