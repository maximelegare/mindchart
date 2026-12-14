import z from "zod";
import {
  assembleThought,
  NotesJoinThoughtsParsedJSONPageSchema,
  NotesJoinThoughtsParsedJSONPageSchemaModel,
  type Thought,
} from "@repo/zod-schemas";

/** Unwrap legacy JSON-stringified note summaries from the DB. */
function normalizeNoteSummary(value: unknown): string {
  if (value == null) return "";
  if (typeof value !== "string") return String(value);
  const trimmed = value.trim();
  if (!trimmed) return "";
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("[") && trimmed.endsWith("]"))
  ) {
    try {
      const parsed = JSON.parse(trimmed);
      if (typeof parsed === "string") return parsed;
      if (Array.isArray(parsed)) return parsed.map(String).join(" ").trim();
    } catch {
      /* keep raw string */
    }
  }
  return value;
}

export const parseNoteAndThoughts = (
  data: unknown
): Array<NotesJoinThoughtsParsedJSONPageSchemaModel> | null => {
  if (!data || !Array.isArray(data)) return null;

  const transformed = data.map((row) => ({
    id: row.note_id,
    titleContentId: row.note_title_content_id ?? undefined,
    title: row.note_title ?? "",
    summary: normalizeNoteSummary(row.note_summary),
    rawText: row.note_raw_text ?? "",
    createdAt: row.note_created_at ?? undefined,
    updatedAt: row.note_updated_at ?? undefined,
    lastViewedAt: row.note_last_viewed_at ?? null,
    folderId: row.folder_id ?? undefined,
    folderLabel: row.folder_label ?? undefined,
    feeling: typeof row.note_feeling === "number" ? row.note_feeling : null,
    locationId: row.location_id ?? null,
    locationName: row.location_name ?? null,
    showTitles: Boolean(row.note_show_titles),
    isSeed: Boolean(row.note_is_seed),
    persons: (() => {
      const raw = row.persons_json;
      if (typeof raw === "string") {
        try {
          return JSON.parse(raw);
        } catch {
          return [];
        }
      }
      return Array.isArray(raw) ? raw : [];
    })(),
    thoughts: (typeof row.thoughts_json === "string"
      ? JSON.parse(row.thoughts_json)
      : Array.isArray(row.thoughts_json)
        ? row.thoughts_json
        : []
    )
      .filter(Boolean)
      .map((thought: Record<string, unknown>) => assembleThought(thought))
      .sort((a: Thought, b: Thought) => (a.position ?? 0) - (b.position ?? 0)),
  }));

  const result = z
    .array(NotesJoinThoughtsParsedJSONPageSchema)
    .safeParse(transformed);
  return result.success ? result.data : null;
};
