import { useCallback, useContext } from "react";
import { LlamaContextInstance } from "../context/llamaContext";
import { getChatRuntime } from "../runtime/chatRuntime";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { ModelId } from "../data/types";

export const useLlamaChat = () => {
  const context = useContext(LlamaContextInstance);
  if (!context) throw new Error("useLlama must be used within a LlamaProvider");

  /**
   * Generates text based on a prompt.
   * Supports an optional onToken callback for UI streaming.
   */
  const generate = useCallback(
    async (prompt: string, onToken?: (token: string) => void) => {
      const chatContext = getChatRuntime() ?? context.chatContext;
      if (!chatContext) {
        throw new Error(
          "Llama model not initialized. Call initializeModel first."
        );
      }

      logAiEvent("llamaChat", "run", context.currentChatModelId);
      const { text } = await chatContext.completion(
        {
          prompt: `User: ${prompt}\nAssistant:`,
          // Enough room for title, summary, and several thought objects.
          // Stopping at "}" previously cut off after the first bullet.
          n_predict: 1000,
          temperature: 0.2,
          // Fewer threads leaves headroom for Android (e.g. recording FGS) after long runs
          n_threads: 4,
          top_p: 0.9,
          stop: ["User:", "</s>", "<|im_end|>"],
        },
        (data) => {
          if (onToken) onToken(data.token);
        }
      );

      return text;
    },
    [context.chatContext]
  );

  return {
    ...context,
    generate,
    currentModelId: context.currentChatModelId as ModelId,
    isReady:
      !!(getChatRuntime() ?? context.chatContext) &&
      !context.isInitializingChat &&
      !context.isDownloading,
  };
};
