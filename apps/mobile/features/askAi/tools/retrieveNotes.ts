import { getThoughtPlainText } from "@repo/zod-schemas";
import {
  getAllThoughtsWithEmbeddingsQuery,
  getFoldersWithEmbeddingsQuery,
  getOPDatabase,
} from "@repo/sqlite";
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

const bestCosine = (
  queryVector: Float32Array,
  vectors: Array<Float32Array | null | undefined>
) => {
  let best = 0;
  for (const vector of vectors) {
    if (!vector) continue;
    const score = cosineSimilarity(queryVector, vector);
    if (score > best) best = score;
  }
  return best;
};

type ThoughtHit = {
  thoughtId: string;
  text: string;
  cosine: number;
  haystack: string;
};

type NoteCandidate = {
  noteId: string;
  noteTitle: string;
  cosine: number;
  haystack: string;
  thoughtHits: ThoughtHit[];
};

export const retrieveNotesTool: AiTool = {
  name: "retrieve_notes",
  description:
    "Find existing saved notes and folders by meaning. Use this when the user wants to get, show, search, or see notes or folders related to a topic. Example: 'get me notes related to reading'. Do not use this to create a new note.",
  parameters: {
    type: "object",
    properties: {
      query: {
        type: "string",
        description: "What to look for in the user's notes and folders",
      },
      limit: {
        type: "integer",
        description: "Maximum number of close matches to return per section",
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

      const db = getOPDatabase();
      const [thoughts, folders] = await Promise.all([
        getAllThoughtsWithEmbeddingsQuery(db),
        getFoldersWithEmbeddingsQuery(db),
      ]);

      const notesById = new Map<string, NoteCandidate>();
      for (const thought of thoughts) {
        const text =
          getThoughtPlainText(thought).trim() ||
          thought.semanticLabel.trim() ||
          thought.title.trim();
        const thoughtCosine = bestCosine(queryVector, [
          thought.embedding,
          thought.titleEmbedding,
        ]);
        const noteTitleCosine = bestCosine(queryVector, [
          thought.noteTitleEmbedding,
        ]);
        const haystack = [
          text,
          thought.title,
          thought.semanticLabel,
          thought.noteTitle,
        ]
          .filter(Boolean)
          .join("\n");

        const existing = notesById.get(thought.noteId);
        const thoughtHit: ThoughtHit | null =
          thoughtCosine > 0 && text
            ? {
                thoughtId: thought.id,
                text,
                cosine: thoughtCosine,
                haystack,
              }
            : null;

        if (existing) {
          existing.cosine = Math.max(
            existing.cosine,
            thoughtCosine,
            noteTitleCosine
          );
          existing.haystack = `${existing.haystack}\n${haystack}`;
          if (thoughtHit) existing.thoughtHits.push(thoughtHit);
          continue;
        }

        notesById.set(thought.noteId, {
          noteId: thought.noteId,
          noteTitle: thought.noteTitle?.trim() || "Untitled",
          cosine: Math.max(thoughtCosine, noteTitleCosine),
          haystack,
          thoughtHits: thoughtHit ? [thoughtHit] : [],
        });
      }

      const rankedNotes = rankRetrieveMatches(
        [...notesById.values()].filter((note) => note.cosine > 0),
        query,
        limit
      );

      const matches = rankedNotes.flatMap((note) => {
        const hits = rankRetrieveMatches(note.thoughtHits, query, limit);
        if (hits.length === 0) {
          return [
            {
              thoughtId: "",
              noteId: note.noteId,
              noteTitle: note.noteTitle,
              text: clip(note.noteTitle),
              score: Number(note.score.toFixed(4)),
              matchLevel: note.matchLevel,
              matchPercent: note.matchPercent,
            },
          ];
        }
        return hits.map((hit) => ({
          thoughtId: hit.thoughtId,
          noteId: note.noteId,
          noteTitle: note.noteTitle,
          text: clip(hit.text),
          score: Number(Math.max(hit.score, note.score).toFixed(4)),
          matchLevel: note.matchLevel,
          matchPercent: note.matchPercent,
        }));
      });

      const folderCandidates = folders.flatMap((folder) => {
        const label = folder.label.trim();
        if (!label || !folder.embedding) return [];
        const cosine = cosineSimilarity(queryVector, folder.embedding);
        if (cosine <= 0) return [];
        return [
          {
            folderId: folder.id,
            label,
            path: folder.path,
            color: folder.color,
            icon: folder.icon,
            cosine,
            haystack: label,
          },
        ];
      });

      const folderMatches = rankRetrieveMatches(
        folderCandidates,
        query,
        limit
      ).map((folder) => ({
        folderId: folder.folderId,
        label: folder.label,
        path: folder.path,
        color: folder.color,
        icon: folder.icon,
        score: Number(folder.score.toFixed(4)),
        matchLevel: folder.matchLevel,
        matchPercent: folder.matchPercent,
      }));

      return { ok: true as const, query, matches, folders: folderMatches };
    });

    return {
      content: JSON.stringify(result),
    };
  },
};
