import { useCallback, useContext } from "react";
import { LlamaContextInstance } from "../context/llamaContext";
import { getFunctionRuntime } from "../runtime/functionRuntime";
import { parseFunctionGemmaToolCalls } from "../utils/parseFunctionGemmaToolCalls";
import {
  sanitizeLlamaMessages,
  sanitizeToolCalls,
  stripThinkTags,
} from "../utils/sanitizeLlamaMessages";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { ModelId } from "../data/types";
import type {
  LlamaCompleteChatOptions,
  LlamaCompleteChatResult,
} from "./useLlamaChat";

export const useLlamaFunction = () => {
  const context = useContext(LlamaContextInstance);
  if (!context) {
    throw new Error("useLlamaFunction must be used within a LlamaProvider");
  }

  const completeFunctionChat = useCallback(
    async (
      options: LlamaCompleteChatOptions
    ): Promise<LlamaCompleteChatResult> => {
      const functionContext = getFunctionRuntime() ?? context.functionContext;
      if (!functionContext) {
        throw new Error(
          "Function model not initialized. Call initializeFunctionModel first."
        );
      }

      logAiEvent("llamaFunction", "run", context.currentFunctionModelId);
      let lastVisible = "";
      const result = await functionContext.completion(
        {
          messages: sanitizeLlamaMessages(options.messages),
          tools: options.tools,
          tool_choice: options.toolChoice ?? "auto",
          jinja: true,
          enable_thinking: false,
          reasoning_format: "auto",
          n_predict: 256,
          temperature: 0.1,
          n_threads: 4,
          top_p: 0.9,
          stop: ["<start_function_response>", "<end_of_turn>"],
        },
        (data) => {
          const visible = stripThinkTags(
            typeof data.content === "string" ? data.content : lastVisible
          );
          if (!visible || visible === lastVisible) return;
          const delta = visible.startsWith(lastVisible)
            ? visible.slice(lastVisible.length)
            : visible;
          lastVisible = visible;
          if (delta) options.onToken?.(delta);
        }
      );

      // `text` is the original completion; `content` has tool markup stripped.
      const raw =
        (typeof result.text === "string" && result.text) ||
        (typeof result.content === "string" && result.content) ||
        "";
      const nativeCalls = parseFunctionGemmaToolCalls(raw);
      const tool_calls = nativeCalls ?? sanitizeToolCalls(result.tool_calls);
      console.log("[AI] llamaFunction output", {
        raw,
        tools: tool_calls?.map((call) => call.function.name),
      });
      return {
        text: stripThinkTags(raw),
        tool_calls,
      };
    },
    [context.functionContext, context.currentFunctionModelId]
  );

  const stopCompletion = useCallback(async () => {
    const functionContext = getFunctionRuntime() ?? context.functionContext;
    await functionContext?.stopCompletion();
  }, [context.functionContext]);

  return {
    ...context,
    completeFunctionChat,
    stopCompletion,
    currentModelId: context.currentFunctionModelId as ModelId,
    isReady:
      !!(getFunctionRuntime() ?? context.functionContext) &&
      !context.isInitializingFunction &&
      !context.isDownloading,
  };
};
