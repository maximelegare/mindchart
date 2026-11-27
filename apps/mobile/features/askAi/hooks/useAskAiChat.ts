import { useCallback, useEffect, useState } from "react";
import type { AiChatMessage } from "@repo/zod-schemas";
import { generateID } from "@/utils/genrateID";
import { useControllers } from "@/api/controllers/useControllers";
import { useRunWithAi } from "@/features/aiManager";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import {
  formatAskAiCommandMessage,
  parseAskAiCommand,
  type AskAiCommand,
} from "../data/askAiCommands";
import {
  getAskAiTool,
  parseToolArguments,
  toOpenAITools,
} from "../tools/registry";
import type { AiToolContext } from "../tools/types";
import { sanitizeToolCalls, toLlamaMessages } from "../utils/toLlamaMessages";
import { useAskAiTabIndicatorStore } from "../context/askAiTabIndicatorStore";

const MAX_TOOL_ROUNDS = 3;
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
  const { completeChat } = useLlamaChat();
  const { classifyThoughtCategory } = useLlamaDecision();
  const runWithAi = useRunWithAi();

  const [draftAssistant, setDraftAssistant] = useState("");
  const [status, setStatus] = useState<"idle" | "thinking" | "creating_note">(
    "idle"
  );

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
            await persist({
              role: "tool",
              type: tool.name === "create_note" ? "generated-note" : "message",
              content: executed.content,
              toolCallId: generateID(),
              toolName: tool.name,
              noteId: executed.noteId,
            });
          } catch (error) {
            await persist({
              role: "tool",
              content: JSON.stringify({
                ok: false,
                error: error instanceof Error ? error.message : "Tool failed",
              }),
              toolCallId: generateID(),
              toolName: tool.name,
            });
          }
          return;
        }

        await runWithAi("llamaChat", async (state) => {
          if (!state.ready) {
            throw new Error("Chat model is not available");
          }

          const history: AiChatMessage[] = [
            ...messages.filter((message) => message.id !== userMessage.id),
            userMessage,
          ];
          const tools = toOpenAITools();
          const toolCtx: AiToolContext = {
            classify: classifyThoughtCategory,
          };

          for (let round = 0; round < MAX_TOOL_ROUNDS; round += 1) {
            setStatus("thinking");
            setDraftAssistant("");
            const result = await completeChat({
              messages: toLlamaMessages(history),
              tools,
              onToken: (token) => {
                setDraftAssistant((previous) => previous + token);
              },
            });

            const toolCalls = sanitizeToolCalls(result.tool_calls);
            const assistantMessage = await persist({
              role: "assistant",
              content: result.text ?? "",
              toolCalls,
            });
            history.push(assistantMessage);
            setDraftAssistant("");

            if (!toolCalls?.length) {
              break;
            }

            for (const call of toolCalls) {
              const tool = getAskAiTool(call.function.name);
              if (!tool) {
                const missing = await persist({
                  role: "tool",
                  content: JSON.stringify({
                    ok: false,
                    error: `Unknown tool: ${call.function.name}`,
                  }),
                  toolCallId: call.id,
                  toolName: call.function.name,
                });
                history.push(missing);
                continue;
              }

              if (tool.name === "create_note") {
                setStatus("creating_note");
              }

              try {
                const executed = await tool.execute(
                  parseToolArguments(call.function.arguments),
                  toolCtx
                );
                const toolMessage = await persist({
                  role: "tool",
                  type:
                    tool.name === "create_note" ? "generated-note" : "message",
                  content: executed.content,
                  toolCallId: call.id,
                  toolName: tool.name,
                  noteId: executed.noteId,
                });
                history.push(toolMessage);
              } catch (error) {
                const failed = await persist({
                  role: "tool",
                  content: JSON.stringify({
                    ok: false,
                    error:
                      error instanceof Error ? error.message : "Tool failed",
                  }),
                  toolCallId: call.id,
                  toolName: tool.name,
                });
                history.push(failed);
              }
            }
          }
        });
      } catch (error) {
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
      classifyThoughtCategory,
      completeChat,
      messages,
      persist,
      runWithAi,
      status,
    ]
  );

  return {
    messages,
    draftAssistant,
    status,
    isBusy: status !== "idle",
    send,
  };
};

export type AskAiChat = ReturnType<typeof useAskAiChat>;
