import type { Note, Thought } from "@repo/zod-schemas";
import type { ClassifyThoughtCategory } from "@/features/notes/noteCreation/features/generateNote/utils/formatNote";

export type AiToolContext = {
  folderId: string | null;
  classify: ClassifyThoughtCategory;
  saveNote: (note: Note, thoughts: Thought[]) => Promise<void>;
};

export type AiToolResult = {
  content: string;
  noteId?: string;
  noteTitle?: string;
};

export type AiTool = {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute: (args: unknown, ctx: AiToolContext) => Promise<AiToolResult>;
};

export type OpenAiTool = {
  type: "function";
  function: {
    name: string;
    description: string;
    parameters: Record<string, unknown>;
  };
};
