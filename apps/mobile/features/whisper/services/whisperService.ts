import { useCallback } from "react";
import { useWhisper } from "../hooks/useWhisperModels";
import { useRunWithAi } from "@/features/aiManager/hooks/useRunWithAi";

export const useWhisperService = () => {
  const { transcribe } = useWhisper();
  const runWithAi = useRunWithAi();

  const transcribeLocal = useCallback(
    async (audioUri: string): Promise<string> => {
      if (!audioUri) {
        throw new Error("Audio URI is required");
      }

      try {
        const result = await runWithAi("whisper", async (state) => {
          if (!state.ready) {
            throw new Error("Whisper not initialized");
          }
          const text = await transcribe(audioUri);
          if (!text) {
            throw new Error("Transcription result is empty");
          }
          return text;
        });
        if (!result) {
          throw new Error("Whisper model is not available");
        }
        return result;
      } catch (error) {
        console.error(error);
        throw new Error("Failed to transcribe audio");
      }
    },
    [runWithAi, transcribe]
  );

  return { transcribeLocal };
};
