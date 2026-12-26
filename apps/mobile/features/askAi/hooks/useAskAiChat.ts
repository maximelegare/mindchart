import { useCallback, useEffect, useRef, useState } from "react";
import type { AiChatMessage } from "@repo/zod-schemas";
import { generateID } from "@/utils/genrateID";
import { useControllers } from "@/api/controllers/useControllers";
import { useCanUseAiEngine, useRunWithAi } from "@/features/aiManager";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { useLlamaFunction } from "@/features/llama/hooks/useLlamaFunction";
import { parseFunctionGemmaToolCalls } from "@/features/llama/utils/parseFunctionGemmaToolCalls";
import { ASK_AI_FUNCTION_PROMPT } from "../data/functionPrompt";
import {
  formatAskAiCommandMessage,
  parseAskAiCommand,
  type AskAiCommand,
} from "../data/askAiCommands";
import {
  getAskAiTool,
  parseToolArguments,
  resolveAskAiRoutedTool,
  shouldRetrieveExistingNotes,
  toOpenAITools,
} from "../tools/registry";
import type { AiToolContext } from "../tools/types";
import { sanitizeToolCalls, toLlamaMessages } from "../utils/toLlamaMessages";
import { useAskAiTabIndicatorStore } from "../context/askAiTabIndicatorStore";

export const ASK_AI_VOICE_SOURCE = "voice";

export type AskAiSendOptions = {
  fromVoice?: boolean;
  command?: AskAiCommand | null;
};

export const useAskAiChat = () => {
  const { aiChat } = useControllers();
  const { data: messages = [] } = aiChat.useFetchAiChatMessagesQuery();
  const { mutateAsync: insertMessage } =
    aiChat.useInsertAiChatMessageMutation();
  const { mutateAsync: deleteAllMessages } =
    aiChat.useDeleteAllAiChatMessagesMutation();
  const { completeChat, stopCompletion: stopChatCompletion } = useLlamaChat();
  const { completeFunctionChat, stopCompletion: stopFunctionCompletion } =
    useLlamaFunction();
  const { classifyThoughtCategory } = useLlamaDecision();
  const runWithAi = useRunWithAi();
  const canUseFunctionModel = useCanUseAiEngine("llamaFunction");

  const [draftAssistant, setDraftAssistant] = useState("");
  const [status, setStatus] = useState<"idle" | "thinking" | "creating_note">(
    "idle"
  );
  const cancelledRef = useRef(false);
  const draftRef = useRef("");

  useEffect(() => {
    useAskAiTabIndicatorStore.getState().setBusy(status !== "idle");
  }, [status]);

  const persist = useCallback(
    async (
      data: Omit<AiChatMessage, "id" | "position" | "createdAt" | "type"> &
        Partial<Pick<AiChatMessage, "id" | "type">>
    ) => {
      return insertMessage({
        id: data.id ?? generateID(),
        role: data.role,
        type: data.type ?? "message",
        content: data.content ?? "",
        toolCalls: data.toolCalls,
        toolCallId: data.toolCallId,
        toolName: data.toolName,
        noteId: data.noteId,
      });
    },
    [insertMessage]
  );

  const send = useCallback(
    async (text: string, options?: AskAiSendOptions) => {
      const trimmed = text.trim();
      if (!trimmed || status !== "idle") return;

      cancelledRef.current = false;
      draftRef.current = "";
      setStatus("thinking");
      useAskAiTabIndicatorStore.getState().setBusy(true);
      setDraftAssistant("");

      try {
        const parsedCommand = parseAskAiCommand(trimmed);
        const command = options?.command ?? parsedCommand.command;
        const content = parsedCommand.command ? parsedCommand.content : trimmed;
        if (command && !content) {
          setStatus("idle");
          useAskAiTabIndicatorStore.getState().setBusy(false);
          return;
        }

        const userMessage = await persist({
          role: "user",
          content: command
            ? formatAskAiCommandMessage(command.token, content)
            : trimmed,
          toolName: options?.fromVoice ? ASK_AI_VOICE_SOURCE : undefined,
        });

        if (!command && !canUseFunctionModel) {
          await persist({
            role: "assistant",
            content: "Select a tool first.",
          });
          return;
        }

        if (command) {
          const tool = getAskAiTool(command.toolName);
          const toolCtx: AiToolContext = {
            classify: classifyThoughtCategory,
          };
          if (!tool) {
            throw new Error(`Unknown tool: ${command.toolName}`);
          }
          if (tool.name === "create_note") {
            setStatus("creating_note");
          }
          const args =
            tool.name === "create_note"
              ? { summary: content }
              : { query: content };
          try {
            const executed = await tool.execute(args, toolCtx);
            if (cancelledRef.current) return;
            await persist({
              role: "tool",
              type: tool.name === "create_note" ? "generated-note" : "message",
              content: executed.content,
              toolCallId: generateID(),
              toolName: tool.name,
              noteId: executed.noteId,
            });
          } catch (error) {
            if (cancelledRef.current) return;
            const message =
              error instanceof Error ? error.message : "Tool failed";
            await persist({
              role: tool.name === "create_note" ? "assistant" : "tool",
              content:
                tool.name === "create_note"
                  ? `Couldn't create that note. ${message}`
                  : JSON.stringify({
                      ok: false,
                      error: message,
                    }),
              toolCallId: generateID(),
              toolName: tool.name,
            });
          }
          return;
        }

        const toolCtx: AiToolContext = {
          classify: classifyThoughtCategory,
        };
        const routed = await runWithAi("llamaFunction", async (state) => {
          if (!state.ready) {
            throw new Error("Function model is not available");
          }
          const result = await completeFunctionChat({
            messages: [
              { role: "system", content: ASK_AI_FUNCTION_PROMPT },
              { role: "user", content },
            ],
            tools: toOpenAITools(),
          });
          if (cancelledRef.current) return false;
          const toolCalls =
            sanitizeToolCalls(result.tool_calls) ??
            parseFunctionGemmaToolCalls(result.text) ??
            (shouldRetrieveExistingNotes(content)
              ? [
                  {
                    type: "function" as const,
                    id: "call_0",
                    function: {
                      name: "retrieve_notes",
                      arguments: JSON.stringify({ query: content }),
                    },
                  },
                ]
              : undefined);
          if (!toolCalls?.length) return false;

          for (const call of toolCalls) {
            const tool = resolveAskAiRoutedTool(call.function.name, content);
            if (!tool) {
              await persist({
                role: "tool",
                content: JSON.stringify({
                  ok: false,
                  error: `Unknown tool: ${call.function.name}`,
                }),
                toolCallId: call.id,
                toolName: call.function.name,
              });
              continue;
            }
            if (tool.name === "create_note") {
              setStatus("creating_note");
            }
            try {
              const parsedArgs = parseToolArguments(call.function.arguments);
              const args =
                parsedArgs &&
                typeof parsedArgs === "object" &&
                !Array.isArray(parsedArgs)
                  ? { ...(parsedArgs as Record<string, unknown>) }
                  : {};
              if (tool.name === "retrieve_notes") {
                const query =
                  (typeof args.query === "string" && args.query.trim()) ||
                  (typeof args.summary === "string" && args.summary.trim()) ||
                  content;
                args.query = query;
              } else if (tool.name === "create_note") {
                const summary =
                  (typeof args.summary === "string" && args.summary.trim()) ||
                  content;
                args.summary = summary;
              }
              const executed = await tool.execute(args, toolCtx);
              if (cancelledRef.current) return true;
              await persist({
                role: "tool",
                type:
                  tool.name === "create_note" ? "generated-note" : "message",
                content: executed.content,
                toolCallId: call.id,
                toolName: tool.name,
                noteId: executed.noteId,
              });
            } catch (error) {
              if (cancelledRef.current) return true;
              const message =
                error instanceof Error ? error.message : "Tool failed";
              await persist({
                role: tool.name === "create_note" ? "assistant" : "tool",
                content:
                  tool.name === "create_note"
                    ? `Couldn't create that note. ${message}`
                    : JSON.stringify({
                        ok: false,
                        error: message,
                      }),
                toolCallId: call.id,
                toolName: tool.name,
              });
            }
          }
          return true;
        });

        if (routed) return;

        await runWithAi("llamaChat", async (state) => {
          if (!state.ready) {
            throw new Error("Chat model is not available");
          }

          const history: AiChatMessage[] = [
            ...messages.filter((message) => message.id !== userMessage.id),
            userMessage,
          ];

          setStatus("thinking");
          draftRef.current = "";
          setDraftAssistant("");
          const result = await completeChat({
            messages: toLlamaMessages(history),
            onToken: (token) => {
              if (cancelledRef.current) return;
              draftRef.current += token;
              setDraftAssistant(draftRef.current);
            },
          });
          if (cancelledRef.current) {
            const partial = draftRef.current.trim();
            if (partial) {
              await persist({
                role: "assistant",
                content: partial,
              });
            }
            return;
          }

          await persist({
            role: "assistant",
            content: result.text ?? "",
          });
          setDraftAssistant("");
        });
      } catch (error) {
        if (cancelledRef.current) {
          const partial = draftRef.current.trim();
          if (partial) {
            await persist({
              role: "assistant",
              content: partial,
            });
          }
          return;
        }
        console.error("Ask AI failed:", error);
        await persist({
          role: "assistant",
          content: "Something went wrong. Please try again.",
        });
      } finally {
        setDraftAssistant("");
        setStatus("idle");
        useAskAiTabIndicatorStore.getState().setBusy(false);
      }
    },
    [
      canUseFunctionModel,
      classifyThoughtCategory,
      completeChat,
      completeFunctionChat,
      messages,
      persist,
      runWithAi,
      status,
    ]
  );

  const stop = useCallback(() => {
    if (status === "idle") return;
    cancelledRef.current = true;
    void stopChatCompletion();
    void stopFunctionCompletion();
  }, [status, stopChatCompletion, stopFunctionCompletion]);

  const clear = useCallback(async () => {
    if (status !== "idle") return;
    setDraftAssistant("");
    await deleteAllMessages();
  }, [deleteAllMessages, status]);

  return {
    messages,
    draftAssistant,
    status,
    isBusy: status !== "idle",
    send,
    stop,
    clear,
  };
};

export type AskAiChat = ReturnType<typeof useAskAiChat>;
