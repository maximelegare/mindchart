import {
  assembleThought,
  NoteSchema,
  type AiChatMessage,
  type Note,
  type Thought,
} from "@repo/zod-schemas";

export type AskAiGeneratedNotePayload = {
  messageId: string;
  title: string;
  note: Note;
  thoughts: Thought[];
  isDraft: boolean;
};

const asRecord = (value: unknown): Record<string, unknown> | null => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return null;
};

const thoughtsFromUnknown = (value: unknown, noteId: string): Thought[] => {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is Record<string, unknown> =>
      Boolean(item && typeof item === "object" && !Array.isArray(item))
    )
    .map((item) =>
      assembleThought({
        ...item,
        noteId: typeof item.noteId === "string" ? item.noteId : noteId,
      })
    );
};

export const parseAskAiGeneratedNote = (
  message: AiChatMessage
): AskAiGeneratedNotePayload | null => {
  if (message.role !== "tool") return null;
  if (message.toolName && message.toolName !== "create_note") return null;

  let parsed: Record<string, unknown> | null = null;
  try {
    parsed = asRecord(JSON.parse(message.content));
  } catch {
    parsed = null;
  }
  if (!parsed || parsed.ok !== true) return null;

  const nestedNote = asRecord(parsed.note);
  if (nestedNote) {
    const noteResult = NoteSchema.safeParse(nestedNote);
    if (noteResult.success) {
      const title =
        (typeof parsed.title === "string" && parsed.title.trim()) ||
        noteResult.data.title;
      return {
        messageId: message.id,
        title,
        note: { ...noteResult.data, title },
        thoughts: thoughtsFromUnknown(parsed.thoughts, noteResult.data.id),
        isDraft: true,
      };
    }
  }

  const savedId =
    (typeof message.noteId === "string" && message.noteId) ||
    (typeof parsed.noteId === "string" ? parsed.noteId : null);
  if (!savedId) return null;

  const title =
    typeof parsed.title === "string" && parsed.title.trim()
      ? parsed.title.trim()
      : "Note";
  return {
    messageId: message.id,
    title,
    note: {
      id: savedId,
      title,
      summary: "",
      rawText: "",
    },
    thoughts: [],
    isDraft: false,
  };
};

export const isAskAiNoteMessage = (message: AiChatMessage) =>
  parseAskAiGeneratedNote(message) != null;

export const askAiGeneratedNoteId = (message: AiChatMessage) =>
  parseAskAiGeneratedNote(message)?.note.id ?? message.noteId ?? null;
