import { useCallback } from "react";
import { useLlamaDecision } from "@/features/llama/hooks/useLlamaDecision";
import { formatNote } from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";
import { ServiceResponse } from "@/api/utils/responseObject";
import { Note, Thought } from "@repo/zod-schemas";
import { useRunWithAi } from "@/features/aiManager/hooks/useRunWithAi";
import { generateNoteFromText } from "./generateNoteFromText";

export type GenerateLocalNoteResult = ServiceResponse<{
  note: Note;
  thoughts: Thought[];
} | null>;

export const useLlamaService = () => {
  const { classifyThoughtCategory } = useLlamaDecision();
  const runWithAi = useRunWithAi();

  const generateLocalNote = useCallback(
    async (transcript: string): Promise<GenerateLocalNoteResult> => {
      try {
        const generated = await runWithAi("llamaChat", async () => {
          const data =
            (await runWithAi(
              "llamaDecision",
              async () =>
                generateNoteFromText(transcript, classifyThoughtCategory),
              { optional: true }
            )) ??
            (await generateNoteFromText(transcript, classifyThoughtCategory));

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
    [classifyThoughtCategory, runWithAi]
  );

  return { generateLocalNote };
};
