import {
  LocalAIResNoteSchema,
  LocalAIResNoteSchemaModel,
  LocalAIResThought,
  Note,
  Thought,
  isTextLikeType,
} from "@repo/zod-schemas";
import { generateID } from "@/utils/genrateID";
import { classifyCategory } from "@/features/categories/utils/classifyCategory";
import type { CategoryKey } from "@repo/sqlite";

export type ClassifyThoughtCategory = (
  text: string
) => CategoryKey | Promise<CategoryKey>;

const thoughtFromLocalAi = async (
  t: LocalAIResThought,
  noteId: string,
  classify: ClassifyThoughtCategory
): Promise<Thought> => {
  const recordId = generateID();
  const thoughtId = t.thoughtId ?? recordId;
  const thoughtTitle = (t.title ?? "").trim();
  const thoughtText = (t.content?.text ?? t.summary ?? "").trim();
  const semanticLabel =
    (t.semanticLabel ?? "").trim() || thoughtTitle || thoughtText;
  const type = t.type ?? "li";
  const categoryId = await classify(
    `${thoughtTitle} ${thoughtText} ${semanticLabel}`
  );
  const base = {
    id: recordId,
    thoughtId,
    noteId,
    contentId: generateID(),
    title: thoughtTitle,
    semanticLabel,
    categoryId,
    titleSource: "generated" as const,
    categorySource: "generated" as const,
    nlpStructureLocked: false,
    createdAt: new Date().toISOString(),
  };

  if (type === "checkbox") {
    return {
      ...base,
      type: "checkbox",
      content: { text: thoughtText, checked: t.content?.checked ?? false },
    };
  }

  if (isTextLikeType(type)) {
    return {
      ...base,
      type,
      content: { text: thoughtText, style: "block" },
    };
  }

  return {
    ...base,
    type: "li",
    content: { text: thoughtText },
  };
};

export const formatNote = async (
  data: LocalAIResNoteSchemaModel,
  rawText: string,
  classify: ClassifyThoughtCategory = classifyCategory
): Promise<{ note: Note; thoughts: Thought[] }> => {
  const { summary, thoughts, title } = LocalAIResNoteSchema.parse(data);

  const noteId = generateID();

  const formatedNote: Note = {
    id: noteId,
    title,
    summary,
    rawText,
    createdAt: new Date().toISOString(),
    showTitles: thoughts.some((thought) => Boolean(thought.title?.trim())),
  };

  const formatedToughts: Thought[] = [];
  for (const thought of thoughts) {
    formatedToughts.push(await thoughtFromLocalAi(thought, noteId, classify));
  }

  return { note: formatedNote, thoughts: formatedToughts };
};
