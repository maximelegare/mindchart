import {
  assembleThought,
  NoteSchema,
  type AiChatMessage,
  type Note,
  type Thought,
} from "@repo/zod-schemas";
import { generateID } from "@/utils/genrateID";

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
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const record = item as Record<string, unknown>;
    try {
      return [
        assembleThought({
          ...record,
          noteId: typeof record.noteId === "string" ? record.noteId : noteId,
          contentId:
            typeof record.contentId === "string" && record.contentId
              ? record.contentId
              : generateID(),
          titleContentId:
            typeof record.titleContentId === "string" && record.titleContentId
              ? record.titleContentId
              : generateID(),
        }),
      ];
    } catch {
      return [];
    }
  });
};

const noteFromUnknown = (
  nestedNote: Record<string, unknown> | null,
  title: string
): Note | null => {
  if (!nestedNote) return null;
  const noteResult = NoteSchema.safeParse(nestedNote);
  if (noteResult.success) {
    return { ...noteResult.data, title: title || noteResult.data.title };
  }
  const id = typeof nestedNote.id === "string" ? nestedNote.id : "";
  if (!id) return null;
  return {
    id,
    titleContentId:
      typeof nestedNote.titleContentId === "string"
        ? nestedNote.titleContentId
        : generateID(),
    title,
    summary: typeof nestedNote.summary === "string" ? nestedNote.summary : "",
    rawText: typeof nestedNote.rawText === "string" ? nestedNote.rawText : "",
    createdAt:
      typeof nestedNote.createdAt === "string"
        ? nestedNote.createdAt
        : undefined,
    showTitles: Boolean(nestedNote.showTitles),
  };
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
  const parsedTitle =
    (typeof parsed.title === "string" && parsed.title.trim()) ||
    (typeof nestedNote?.title === "string" ? nestedNote.title.trim() : "");
  const draftNote = noteFromUnknown(nestedNote, parsedTitle);
  if (draftNote) {
    return {
      messageId: message.id,
      title: parsedTitle || draftNote.title,
      note: draftNote,
      thoughts: thoughtsFromUnknown(parsed.thoughts, draftNote.id),
      isDraft: true,
    };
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
