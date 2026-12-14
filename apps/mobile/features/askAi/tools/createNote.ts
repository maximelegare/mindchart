import type { Thought } from "@repo/zod-schemas";
import { runWithAi } from "@/features/aiManager";
import { formatNote } from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";
import { GENERATED_NOTE_JSON_SCHEMA } from "@/features/llama/data/models/chat/queries/generateNote/generatedNoteJsonSchema";
import { generateNoteFromText } from "@/features/llama/services/generateNoteFromText";
import type { AiTool, AiToolResult } from "./types";

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const jsonSafeThoughts = (thoughts: Thought[]) =>
  thoughts.map((thought) => {
    const { nlpStructureAnchor, ...rest } = thought;
    return {
      ...rest,
      ...(nlpStructureAnchor
        ? { nlpStructureAnchor: Array.from(nlpStructureAnchor) }
        : {}),
    };
  });

export const createNoteTool: AiTool = {
  name: "create_note",
  description:
    "Create a NEW note from content the user is providing. Use only when they want to save, capture, or write something down. Do not use this to get, find, search, or show existing notes.",
  parameters: GENERATED_NOTE_JSON_SCHEMA as Record<string, unknown>,
  execute: async (args, ctx): Promise<AiToolResult> => {
    const record = asRecord(args);
    const summary = typeof record.summary === "string" ? record.summary : "";
    const title = typeof record.title === "string" ? record.title : "";
    const payload = { title, summary };
    const fallback = summary.trim() || title.trim();
    if (!fallback) {
      throw new Error("create_note requires a title or summary");
    }
    const source = [title.trim() && `Title: ${title.trim()}`, summary.trim()]
      .filter(Boolean)
      .join("\n\n");

    const formatted =
      (await runWithAi(
        "llamaChat",
        async (state) => {
          if (!state.ready) return null;
          try {
            return (
              (await runWithAi(
                "llamaDecision",
                async () => generateNoteFromText(source, ctx.classify),
                { optional: true }
              )) ?? (await generateNoteFromText(source, ctx.classify))
            );
          } catch (error) {
            console.warn("create_note model formatting failed:", error);
            return null;
          }
        },
        { optional: true }
      )) ?? (await formatNote(payload, fallback, ctx.classify));

    return {
      content: JSON.stringify({
        ok: true,
        title: formatted.note.title,
        note: formatted.note,
        thoughts: jsonSafeThoughts(formatted.thoughts),
      }),
      noteTitle: formatted.note.title,
    };
  },
};
