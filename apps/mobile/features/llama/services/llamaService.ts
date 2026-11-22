import { useCallback } from "react";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { stringToJson } from "@/features/llama/utils/stringToJson";
import { formatNote } from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";
import { QUERIES } from "../data/models/chat/queries/queries";
import { GENERATED_NOTE_JSON_SCHEMA } from "../data/models/chat/queries/generateNote/generatedNoteJsonSchema";
import { ServiceResponse } from "@/api/utils/responseObject";
import { Note, Thought } from "@repo/zod-schemas";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useRunWithAi } from "@/features/aiManager/hooks/useRunWithAi";

export type GenerateLocalNoteResult = ServiceResponse<{
  note: Note;
  thoughts: Thought[];
} | null>;

export const useLlamaService = () => {
  const { generate } = useLlamaChat();
  const { classifyThoughtCategory } = useLlamaDecision();
  const llamaChat = useAISettingsPreferences((state) => state.llamaChat);
  const runWithAi = useRunWithAi();

  const generateLocalNote = useCallback(
    async (transcript: string): Promise<GenerateLocalNoteResult> => {
      try {
        const generated = await runWithAi("llamaChat", async () => {
          const modelId = llamaChat;
          if (!(modelId in QUERIES)) {
            return ServiceResponse.failure(
              "Unsupported model query mapping",
              null
            );
          }

          const promptFn = QUERIES[modelId as keyof typeof QUERIES];
          const prompt = promptFn(transcript);

          const chatResponse = await generate(prompt, {
            responseFormat: {
              type: "json_schema",
              json_schema: {
                strict: true,
                schema: GENERATED_NOTE_JSON_SCHEMA,
              },
            },
          });
          if (!chatResponse) {
            return ServiceResponse.failure("Response is null", null);
          }

          const chatResponseJson = stringToJson(chatResponse);
          if (!chatResponseJson) {
            return ServiceResponse.failure("Response is not valid JSON", null);
          }

          const data =
            (await runWithAi(
              "llamaDecision",
              async () =>
                formatNote(
                  chatResponseJson,
                  transcript,
                  classifyThoughtCategory
                ),
              { optional: true }
            )) ??
            (await formatNote(
              chatResponseJson,
              transcript,
              classifyThoughtCategory
            ));

          return ServiceResponse.success(
            "Success generating the note & thoughts",
            {
              thoughts: data.thoughts,
              note: data.note,
            }
          );
        });

        return (
          generated ??
          ServiceResponse.failure("Chat model is not available", null)
        );
      } catch (error) {
        console.error("Error generating note:", error);
        return ServiceResponse.failure("Error generating note", null);
      }
    },
    [classifyThoughtCategory, generate, llamaChat, runWithAi]
  );

  return { generateLocalNote };
};
