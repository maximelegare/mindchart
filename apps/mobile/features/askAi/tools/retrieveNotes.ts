import { getThoughtPlainText } from "@repo/zod-schemas";
import { getAllThoughtsWithEmbeddingsQuery, getOPDatabase } from "@repo/sqlite";
import { runWithAi } from "@/features/aiManager";
import { cosineSimilarity } from "@/lib/nlp/embeddingSimilarity";
import { embedText } from "@/features/llama/utils/embedText";
import { rankRetrieveMatches } from "../utils/rankRetrieveMatches";
import type { AiTool, AiToolResult } from "./types";

const DEFAULT_LIMIT = 4;
const MAX_LIMIT = 6;
const CLIP_CHARS = 240;

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const clip = (value: string) => {
  const trimmed = value.trim();
  if (trimmed.length <= CLIP_CHARS) return trimmed;
  return `${trimmed.slice(0, CLIP_CHARS).trimEnd()}…`;
};

export const retrieveNotesTool: AiTool = {
  name: "retrieve_notes",
  description:
    "Find existing saved notes by meaning. Use this when the user wants to get, show, search, or see notes related to a topic. Example: 'get me notes related to reading'. Do not use this to create a new note.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "What to look for in the user's notes",
      },
      limit: {
        type: "integer",
        description: "Maximum number of close matches to return",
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
      const candidates = thoughts.flatMap((thought) => {
        if (!thought.embedding) return [];
        const text =
          getThoughtPlainText(thought).trim() ||
          thought.semanticLabel.trim() ||
          thought.title.trim();
        if (!text) return [];
        const cosine = cosineSimilarity(queryVector, thought.embedding);
        if (cosine <= 0) return [];
        const haystack = [
          text,
          thought.title,
          thought.semanticLabel,
          thought.noteTitle,
        ]
          .filter(Boolean)
          .join("\n");
        return [
          {
            thoughtId: thought.id,
            noteId: thought.noteId,
            noteTitle: thought.noteTitle?.trim() || "Untitled",
            text,
            cosine,
            haystack,
          },
        ];
      });

      const ranked = rankRetrieveMatches(candidates, query, limit);
      const matches = ranked.map((match) => ({
        thoughtId: match.thoughtId,
        noteId: match.noteId,
        noteTitle: match.noteTitle,
        text: clip(match.text),
        score: Number(match.score.toFixed(4)),
        matchLevel: match.matchLevel,
        matchPercent: match.matchPercent,
      }));

      return { ok: true as const, query, matches };
    });

    return {
      content: JSON.stringify(result),
    };
  },
};
