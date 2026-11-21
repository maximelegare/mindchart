import { useCallback, useContext } from "react";

import { WhisperContextInstance } from "../context/whispterContext";
import { getWhisperRuntime } from "../runtime/whisperRuntime";
import { logAiEvent } from "@/features/aiManager/services/aiLog";

export const useWhisper = () => {
  const context = useContext(WhisperContextInstance);
  if (!context)
    throw new Error("useWhisper must be used within a WhisperProvider");

  const transcribe = useCallback(
    async (audioUri: string, options: any = {}) => {
      const whisperContext = getWhisperRuntime() ?? context.whisperContext;
      if (!whisperContext) throw new Error("Whisper not initialized");

      logAiEvent("whisper", "run", context.currentModelId);
      // whisper.rn's transcribe returns { stop, promise }
      const { promise } = whisperContext.transcribe(audioUri, {
        language: "en",
        ...options,
      });

      const { result } = await promise;
      return result;
    },
    [context.whisperContext]
  );

  return {
    ...context,
    transcribe,
    isReady:
      !!(getWhisperRuntime() ?? context.whisperContext) &&
      !context.isInitializing,
  };
};
