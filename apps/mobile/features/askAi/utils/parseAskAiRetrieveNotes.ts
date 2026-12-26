import type { AiChatMessage } from "@repo/zod-schemas";
import type { AskAiMatchLevel } from "./rankRetrieveMatches";

export type AskAiRetrieveMatch = {
  thoughtId: string;
  noteId: string;
  noteTitle: string;
  text: string;
  score: number;
  matchLevel: AskAiMatchLevel;
  matchPercent: number;
};

export type AskAiRetrieveFolder = {
  folderId: string;
  label: string;
  path: string;
  color: string | null;
  icon: string | null;
  score: number;
  matchLevel: AskAiMatchLevel;
  matchPercent: number;
};

export type AskAiRetrieveNotesPayload = {
  ok: boolean;
  query?: string;
  error?: string;
  matches: AskAiRetrieveMatch[];
  folders: AskAiRetrieveFolder[];
};

export type AskAiRetrieveNoteCard = {
  noteId: string;
  title: string;
  thoughtIds: string[];
  score: number;
  matchLevel: AskAiMatchLevel;
  matchPercent: number;
};

const parseMatchLevel = (value: unknown): AskAiMatchLevel => {
  if (value === "high" || value === "medium" || value === "far") return value;
  return "medium";
};

export const groupRetrieveMatchesByNote = (
  matches: AskAiRetrieveMatch[]
): AskAiRetrieveNoteCard[] => {
  const grouped = new Map<string, AskAiRetrieveNoteCard>();
  for (const match of matches) {
    const existing = grouped.get(match.noteId);
    if (existing) {
      if (match.thoughtId && !existing.thoughtIds.includes(match.thoughtId)) {
        existing.thoughtIds.push(match.thoughtId);
      }
      if (match.score > existing.score) {
        existing.score = match.score;
        existing.matchLevel = match.matchLevel;
        existing.matchPercent = match.matchPercent;
      }
      continue;
    }
    grouped.set(match.noteId, {
      noteId: match.noteId,
      title: match.noteTitle,
      thoughtIds: match.thoughtId ? [match.thoughtId] : [],
      score: match.score,
      matchLevel: match.matchLevel,
      matchPercent: match.matchPercent,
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

const parseFolder = (value: unknown): AskAiRetrieveFolder | null => {
  const record = asRecord(value);
  if (!record) return null;
  const folderId = typeof record.folderId === "string" ? record.folderId : "";
  const label = typeof record.label === "string" ? record.label.trim() : "";
  if (!folderId || !label) return null;
  return {
    folderId,
    label,
    path: typeof record.path === "string" ? record.path : "",
    color: typeof record.color === "string" ? record.color : null,
    icon: typeof record.icon === "string" ? record.icon : null,
    score: typeof record.score === "number" ? record.score : 0,
    matchLevel: parseMatchLevel(record.matchLevel),
    matchPercent:
      typeof record.matchPercent === "number"
        ? Math.max(0, Math.min(99, Math.round(record.matchPercent)))
        : Math.max(
            0,
            Math.min(
              99,
              Math.round(
                (typeof record.score === "number" ? record.score : 0) * 100
              )
            )
          ),
  };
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
    matchLevel: parseMatchLevel(record.matchLevel),
    matchPercent:
      typeof record.matchPercent === "number"
        ? Math.max(0, Math.min(99, Math.round(record.matchPercent)))
        : Math.max(
            0,
            Math.min(
              99,
              Math.round(
                (typeof record.score === "number" ? record.score : 0) * 100
              )
            )
          ),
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
    const folders = Array.isArray(parsed.folders)
      ? parsed.folders.flatMap((item) => {
          const folder = parseFolder(item);
          return folder ? [folder] : [];
        })
      : [];
    return {
      ok: parsed.ok === true,
      query: typeof parsed.query === "string" ? parsed.query : undefined,
      error: typeof parsed.error === "string" ? parsed.error : undefined,
      matches,
      folders,
    };
  } catch {
    return null;
  }
};
