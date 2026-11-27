import type { AiChatMessage } from "@repo/zod-schemas";

export type AskAiRetrieveMatch = {
  thoughtId: string;
  noteId: string;
  noteTitle: string;
  text: string;
  score: number;
};

export type AskAiRetrieveNotesPayload = {
  ok: boolean;
  query?: string;
  error?: string;
  matches: AskAiRetrieveMatch[];
};

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const parseMatch = (value: unknown): AskAiRetrieveMatch | null => {
  const record = asRecord(value);
  if (!record) return null;
  const noteId = typeof record.noteId === "string" ? record.noteId : "";
  if (!noteId) return null;
  return {
    thoughtId: typeof record.thoughtId === "string" ? record.thoughtId : "",
    noteId,
    noteTitle:
      typeof record.noteTitle === "string" && record.noteTitle.trim()
        ? record.noteTitle.trim()
        : "Untitled",
    text: typeof record.text === "string" ? record.text : "",
    score: typeof record.score === "number" ? record.score : 0,
  };
};

export const parseAskAiRetrieveNotes = (
  message: AiChatMessage
): AskAiRetrieveNotesPayload | null => {
  if (message.toolName !== "retrieve_notes") return null;
  if (message.role !== "tool") return null;
  try {
    const parsed = asRecord(JSON.parse(message.content));
    if (!parsed) return null;
    const matches = Array.isArray(parsed.matches)
      ? parsed.matches.flatMap((item) => {
          const match = parseMatch(item);
          return match ? [match] : [];
        })
      : [];
    return {
      ok: parsed.ok === true,
      query: typeof parsed.query === "string" ? parsed.query : undefined,
      error: typeof parsed.error === "string" ? parsed.error : undefined,
      matches,
    };
  } catch {
    return null;
  }
};
