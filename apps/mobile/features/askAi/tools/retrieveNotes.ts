import { getThoughtPlainText, type Thought } from "@repo/zod-schemas";
import {
  getAllThoughtsWithEmbeddingsQuery,
  getNotesByIdsWithAssociatedThoughtsQuery,
  getOPDatabase,
} from "@repo/sqlite";
import { runWithAi } from "@/features/aiManager";
import { cosineSimilarity } from "@/lib/nlp/embeddingSimilarity";
import { embedText } from "@/features/llama/utils/embedText";
import { parseNoteAndThoughts } from "@/features/notes/shared/utils/parseNoteAndThoughts";
import { stripHtml } from "@/components/ui/thoughtsEditor";
import type { AiTool, AiToolResult } from "./types";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 16;

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const thoughtLine = (thought: Thought) => {
  const title = stripHtml(thought.title || "").trim();
  const text = stripHtml(
    getThoughtPlainText(thought) || thought.semanticLabel || ""
  ).trim();
  if (title && text && title !== text) return `${title}\n${text}`;
  return title || text;
};

const formatNoteContent = (thoughts: Thought[], fallback = "") => {
  const body = thoughts.map(thoughtLine).filter(Boolean).join("\n\n");
  return body || fallback.trim();
};

export const retrieveNotesTool: AiTool = {
  name: "retrieve_notes",
  description:
    "Search the user's saved notes by meaning. Use this when they ask about something they may have written down, or when you need facts from their MindChart before answering.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "What to look for in the user's notes",
      },
      limit: {
        type: "integer",
        description: "Maximum number of notes to return",
      },
    },
    required: ["query"],
  },
  execute: async (args): Promise<AiToolResult> => {
    const record = asRecord(args);
    const query =
      (typeof record.query === "string" && record.query.trim()) ||
      (typeof record.summary === "string" && record.summary.trim()) ||
      "";
    if (!query) {
      throw new Error("retrieve_notes requires a query");
    }
    const requested =
      typeof record.limit === "number" && Number.isFinite(record.limit)
        ? Math.floor(record.limit)
        : DEFAULT_LIMIT;
    const limit = Math.min(MAX_LIMIT, Math.max(1, requested));

    const result = await runWithAi("embeddings", async (state) => {
      if (!state.ready) {
        return {
          ok: false as const,
          error:
            "Embeddings are not available. Enable EmbeddingGemma 2 in Settings.",
        };
      }

      const queryVector = await embedText(query, "query");
      if (queryVector.length === 0) {
        return { ok: false as const, error: "Could not embed the query." };
      }

      const thoughts = await getAllThoughtsWithEmbeddingsQuery(getOPDatabase());
      const ranked = thoughts
        .flatMap((thought) => {
          if (!thought.embedding) return [];
          const text =
            getThoughtPlainText(thought).trim() ||
            thought.semanticLabel.trim() ||
            thought.title.trim();
          if (!text) return [];
          const score = cosineSimilarity(queryVector, thought.embedding);
          if (score <= 0) return [];
          return [
            {
              thoughtId: thought.id,
              noteId: thought.noteId,
              score,
            },
          ];
        })
        .sort((left, right) => right.score - left.score);

      const noteIds: string[] = [];
      const scoreByNoteId = new Map<string, number>();
      const thoughtIdByNoteId = new Map<string, string>();
      for (const match of ranked) {
        if (scoreByNoteId.has(match.noteId)) continue;
        scoreByNoteId.set(match.noteId, match.score);
        thoughtIdByNoteId.set(match.noteId, match.thoughtId);
        noteIds.push(match.noteId);
        if (noteIds.length >= limit) break;
      }

      const rows = await getNotesByIdsWithAssociatedThoughtsQuery(
        getOPDatabase(),
        noteIds
      );
      const notes = parseNoteAndThoughts(rows) ?? [];
      const notesById = new Map(notes.map((note) => [note.id, note]));

      const matches = noteIds.flatMap((noteId) => {
        const note = notesById.get(noteId);
        if (!note) return [];
        const fallback =
          typeof note.rawText === "string" ? note.rawText : note.summary;
        return [
          {
            thoughtId: thoughtIdByNoteId.get(noteId) ?? "",
            noteId,
            noteTitle: note.title.trim() || "Untitled",
            text: formatNoteContent(note.thoughts as Thought[], fallback),
            score: Number((scoreByNoteId.get(noteId) ?? 0).toFixed(4)),
          },
        ];
      });

      return { ok: true as const, query, matches };
    });

    return {
      content: JSON.stringify(result),
    };
  },
};
