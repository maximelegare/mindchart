import { runWithAi } from "@/features/aiManager";
import { formatNote } from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";
import { GENERATED_NOTE_JSON_SCHEMA } from "@/features/llama/data/models/chat/queries/generateNote/generatedNoteJsonSchema";
import type { AiTool, AiToolResult } from "./types";

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

export const createNoteTool: AiTool = {
  name: "create_note",
  description:
    "Create a note in the user's MindChart from a title and a summary. Use this when the user wants to save, capture, or turn spoken or written content into a note. The summary can be free-form notes with paragraphs, line breaks, and bullets.",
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

    const formatted =
      (await runWithAi(
        "llamaDecision",
        async () => formatNote(payload, fallback, ctx.classify),
        { optional: true }
      )) ?? (await formatNote(payload, fallback, ctx.classify));

    const note = { ...formatted.note, folderId: ctx.folderId };
    await ctx.saveNote(note, formatted.thoughts);

    return {
      content: JSON.stringify({
        ok: true,
        noteId: note.id,
        title: note.title,
      }),
      noteId: note.id,
      noteTitle: note.title,
    };
  },
};
