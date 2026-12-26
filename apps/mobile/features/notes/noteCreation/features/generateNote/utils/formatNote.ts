import { Note, Thought } from "@repo/zod-schemas";
import { generateID } from "@/utils/genrateID";
import { classifyCategory } from "@/features/categories/utils/classifyCategory";
import type { CategoryKey } from "@repo/sqlite";
import { htmlToThoughts } from "@/components/ui/thoughtsEditor/thoughtsHtml";
import { applyEditorNlpResult } from "@/features/nlp/applyEditorNlpResult";
import { createNlpJob, processNlpJob } from "@/lib/nlp";
import { textToThoughtsEditorHtml } from "./textToThoughtsEditorHtml";

export type ClassifyThoughtCategory = (
  text: string
) => CategoryKey | Promise<CategoryKey>;

const summaryFromUnknown = (value: unknown): string => {
  if (typeof value === "string") return value.trim();
  if (Array.isArray(value)) {
    return value
      .map((item) => {
        if (typeof item === "string") return item.trim();
        if (item && typeof item === "object") {
          const record = item as Record<string, unknown>;
          return (
            summaryFromUnknown(record.summary) ||
            summaryFromUnknown(record.text) ||
            summaryFromUnknown(record.title)
          );
        }
        return "";
      })
      .filter(Boolean)
      .join("\n");
  }
  return "";
};

const coerceGeneratedNote = (
  data: unknown,
  fallbackText: string
): { title: string; summary: string } => {
  if (Array.isArray(data)) {
    const first = data[0];
    if (first && typeof first === "object" && !Array.isArray(first)) {
      return coerceGeneratedNote(first, fallbackText);
    }
    return { title: "", summary: summaryFromUnknown(data) || fallbackText };
  }

  if (data && typeof data === "object") {
    const record = data as Record<string, unknown>;
    const title = typeof record.title === "string" ? record.title.trim() : "";
    const summary =
      summaryFromUnknown(record.summary) ||
      summaryFromUnknown(record.notes) ||
      summaryFromUnknown(record.content) ||
      summaryFromUnknown(record.thoughts) ||
      fallbackText;
    return { title, summary };
  }

  if (typeof data === "string") {
    return { title: "", summary: data.trim() || fallbackText };
  }

  return { title: "", summary: fallbackText };
};

const titleFromSummary = (summary: string) =>
  summary.split(/\s+/).filter(Boolean).slice(0, 8).join(" ");

export const formatNote = async (
  data: unknown,
  rawText: string,
  classify: ClassifyThoughtCategory = classifyCategory
): Promise<{ note: Note; thoughts: Thought[] }> => {
  const coerced = coerceGeneratedNote(data, rawText);
  const summary = coerced.summary.trim() || rawText.trim();
  const title = coerced.title.trim() || titleFromSummary(summary);
  const noteId = generateID();
  const parsed = htmlToThoughts(
    textToThoughtsEditorHtml(summary),
    noteId,
    [],
    false
  );

  const thoughts: Thought[] = [];
  for (const thought of parsed) {
    const source = { ...thought, noteId };
    const result = await processNlpJob(createNlpJob(source), classify);
    const expanded = applyEditorNlpResult([source], result, noteId);
    thoughts.push(...(expanded ?? [source]));
  }

  return {
    note: {
      id: noteId,
      titleContentId: generateID(),
      title,
      summary,
      rawText,
      createdAt: new Date().toISOString(),
      showTitles: thoughts.some((thought) => Boolean(thought.title?.trim())),
    },
    thoughts:
      thoughts.length > 0
        ? thoughts
        : htmlToThoughts(
            textToThoughtsEditorHtml(summary || rawText),
            noteId,
            [],
            false
          ),
  };
};
