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

export type AskAiRetrieveNoteCard = {
  noteId: string;
  title: string;
  content: string;
  score: number;
};

export const groupRetrieveMatchesByNote = (
  matches: AskAiRetrieveMatch[]
): AskAiRetrieveNoteCard[] => {
  const grouped = new Map<string, AskAiRetrieveNoteCard>();
  for (const match of matches) {
    const existing = grouped.get(match.noteId);
    if (existing) {
      if (match.text && !existing.content.includes(match.text)) {
        existing.content = existing.content
          ? `${existing.content}\n\n${match.text}`
          : match.text;
      }
      existing.score = Math.max(existing.score, match.score);
      continue;
    }
    grouped.set(match.noteId, {
      noteId: match.noteId,
      title: match.noteTitle,
      content: match.text,
      score: match.score,
    });
  }
  return [...grouped.values()].sort((left, right) => right.score - left.score);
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
