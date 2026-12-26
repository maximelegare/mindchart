import { useCallback, useContext } from "react";
import type {
  CompletionResponseFormat,
  RNLlamaOAICompatibleMessage,
  ToolCall,
} from "llama.rn";
import { LlamaContextInstance } from "../context/llamaContext";
import { getChatRuntime } from "../runtime/chatRuntime";
import {
  sanitizeLlamaMessages,
  sanitizeToolCalls,
  stripThinkTags,
} from "../utils/sanitizeLlamaMessages";
import { logAiEvent } from "@/features/aiManager/services/aiLog";
import { ModelId } from "../data/types";

export type LlamaGenerateOptions = {
  onToken?: (token: string) => void;
  responseFormat?: CompletionResponseFormat;
};

export type LlamaChatMessage = RNLlamaOAICompatibleMessage & {
  tool_calls?: ToolCall[];
  tool_call_id?: string;
  name?: string;
};

export type LlamaCompleteChatOptions = {
  messages: LlamaChatMessage[];
  tools?: object;
  toolChoice?: string;
  onToken?: (token: string) => void;
};

export type LlamaCompleteChatResult = {
  text: string;
  tool_calls?: ToolCall[];
};

export const useLlamaChat = () => {
  const context = useContext(LlamaContextInstance);
  if (!context) throw new Error("useLlama must be used within a LlamaProvider");

  /**
   * Generates text based on a prompt.
   * Supports an optional onToken callback for UI streaming.
   */
  const generate = useCallback(
    async (prompt: string, options?: LlamaGenerateOptions) => {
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
          // Title + free-form summary; thoughts are parsed after generation.
          n_predict: 1000,
          temperature: 0.2,
          // Fewer threads leaves headroom for Android (e.g. recording FGS) after long runs
          n_threads: 4,
          top_p: 0.9,
          stop: ["User:", "</s>", "<|im_end|>"],
          enable_thinking: false,
          ...(options?.responseFormat
            ? { response_format: options.responseFormat }
            : {}),
        },
        (data) => {
          options?.onToken?.(data.token);
        }
      );

      return text;
    },
    [context.chatContext]
  );

  const completeChat = useCallback(
    async (
      options: LlamaCompleteChatOptions
    ): Promise<LlamaCompleteChatResult> => {
      const chatContext = getChatRuntime() ?? context.chatContext;
      if (!chatContext) {
        throw new Error(
          "Llama model not initialized. Call initializeModel first."
        );
      }

      logAiEvent("llamaChat", "run", context.currentChatModelId);
      const run = async (messages: LlamaChatMessage[]) => {
        let lastVisible = "";
        const result = await chatContext.completion(
          {
            messages: sanitizeLlamaMessages(messages),
            tools: options.tools,
            tool_choice: options.toolChoice ?? "auto",
            jinja: true,
            enable_thinking: false,
            reasoning_format: "auto",
            n_predict: 1024,
            temperature: 0.3,
            n_threads: 4,
            top_p: 0.9,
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
        return {
          text: stripThinkTags(result.content || result.text || ""),
          tool_calls: sanitizeToolCalls(result.tool_calls),
        };
      };

      try {
        return await run(options.messages);
      } catch (error) {
        const message =
          error instanceof Error ? error.message : String(error ?? "");
        if (!/context is full/i.test(message)) throw error;
        const system = options.messages.filter((row) => row.role === "system");
        const lastUser = [...options.messages]
          .reverse()
          .find((row) => row.role === "user");
        if (!lastUser) throw error;
        return await run([...system, lastUser]);
      }
    },
    [context.chatContext]
  );

  const stopCompletion = useCallback(async () => {
    const chatContext = getChatRuntime() ?? context.chatContext;
    await chatContext?.stopCompletion();
  }, [context.chatContext]);

  return {
    ...context,
    generate,
    completeChat,
    stopCompletion,
    currentModelId: context.currentChatModelId as ModelId,
    isReady:
      !!(getChatRuntime() ?? context.chatContext) &&
      !context.isInitializingChat &&
      !context.isDownloading,
  };
};
