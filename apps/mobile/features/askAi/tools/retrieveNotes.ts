import { getThoughtPlainText } from "@repo/zod-schemas";
import { getAllThoughtsWithEmbeddingsQuery, getOPDatabase } from "@repo/sqlite";
import { runWithAi } from "@/features/aiManager";
import { cosineSimilarity } from "@/lib/nlp/embeddingSimilarity";
import { embedText } from "@/features/llama/utils/embedText";
import type { AiTool, AiToolResult } from "./types";

const DEFAULT_LIMIT = 8;
const MAX_LIMIT = 16;
const MAX_TEXT_CHARS = 400;

const asRecord = (value: unknown): Record<string, unknown> => {
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
};

const clip = (value: string) =>
  value.length > MAX_TEXT_CHARS
    ? `${value.slice(0, MAX_TEXT_CHARS).trimEnd()}…`
    : value;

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
        description: "Maximum number of matches to return",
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
              noteTitle: (() => {
                const title = (thought as { noteTitle?: unknown }).noteTitle;
                return typeof title === "string" && title.trim()
                  ? title.trim()
                  : "Untitled";
              })(),
              text: clip(text),
              score: Number(score.toFixed(4)),
            },
          ];
        })
        .sort((left, right) => right.score - left.score)
        .slice(0, limit);

      return { ok: true as const, query, matches: ranked };
    });

    return {
      content: JSON.stringify(result),
    };
  },
};
