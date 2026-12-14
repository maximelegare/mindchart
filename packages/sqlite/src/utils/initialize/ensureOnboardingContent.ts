import { and, eq, like, notLike } from "drizzle-orm";
import { Note, Thought, isTextLikeType } from "@repo/zod-schemas";
import { FolderTable, NoteTable } from "../../schema.root";
import {
  ONBOARDING_AREA_COLOR,
  ONBOARDING_AREA_ICON,
  ONBOARDING_AREA_LABEL,
  ONBOARDING_NOTE_ID,
  ONBOARDING_NOTE_SUMMARY,
  ONBOARDING_NOTE_TITLE,
  ONBOARDING_THOUGHTS,
  PREVIOUS_ONBOARDING_NOTE_IDS,
  type OnboardingThoughtDef,
} from "../../data/onboardingNote";
import { insertFolderQuery } from "../../queries/folders/insertFolder";
import { buildRootFolderPath } from "../../queries/folders/folderPath";
import { deleteNoteByIdQuery } from "../../queries/notes/deleteNoteById";
import { insertNoteQuery } from "../../queries/notes/insertNote";
import { insertThoughtsQuery } from "../../queries/thoughts/insertThoughts";
import { generateID } from "../generareID";
import { getOPDatabase } from "./getOPDatabase";

const thoughtFromDef = (
  def: OnboardingThoughtDef,
  noteId: string,
  createdAt: string
): Thought => {
  const id = generateID();
  const base = {
    noteId,
    id,
    thoughtId: id,
    contentId: generateID(),
    titleContentId: generateID(),
    title: def.title,
    semanticLabel: def.semanticLabel,
    categoryId: def.categoryId,
    titleSource: "generated" as const,
    categorySource: "generated" as const,
    nlpStructureLocked: false,
    isSeed: false,
    createdAt,
  };

  if (def.type === "checkbox") {
    return {
      ...base,
      type: "checkbox",
      content: { text: def.text, checked: Boolean(def.checked) },
    };
  }

  if (isTextLikeType(def.type)) {
    return {
      ...base,
      type: def.type,
      content: {
        text: def.text,
        style: def.style === "inline" ? "inline" : "block",
      },
    };
  }

  return {
    ...base,
    type: "li",
    content: { text: def.text },
  };
};

/**
 * First-launch Onboarding area + editor tour note.
 * Not seed data — survives clear seed.
 */
export const ensureOnboardingContent = async () => {
  const db = getOPDatabase();

  const existingAreas = await db
    .select({
      id: FolderTable.id,
      label: FolderTable.label,
    })
    .from(FolderTable)
    .where(
      and(like(FolderTable.path, "/%"), notLike(FolderTable.path, "/%/%"))
    );

  let areaId = existingAreas.find(
    (area) =>
      area.label.trim().toLowerCase() === ONBOARDING_AREA_LABEL.toLowerCase()
  )?.id;

  if (!areaId) {
    areaId = generateID();
    await insertFolderQuery(db, {
      id: areaId,
      path: buildRootFolderPath(areaId),
      label: ONBOARDING_AREA_LABEL,
      color: ONBOARDING_AREA_COLOR,
      icon: ONBOARDING_AREA_ICON,
      isSeed: false,
      createdAt: new Date().toISOString(),
    });
  }

  for (const previousId of PREVIOUS_ONBOARDING_NOTE_IDS) {
    await deleteNoteByIdQuery(db, previousId);
  }

  const [existingNote] = await db
    .select({ id: NoteTable.id })
    .from(NoteTable)
    .where(eq(NoteTable.id, ONBOARDING_NOTE_ID))
    .limit(1);
  if (existingNote) return;

  const createdAt = new Date().toISOString();
  const note: Note = {
    id: ONBOARDING_NOTE_ID,
    titleContentId: generateID(),
    title: ONBOARDING_NOTE_TITLE,
    summary: ONBOARDING_NOTE_SUMMARY,
    rawText: "",
    folderId: areaId,
    createdAt,
    updatedAt: createdAt,
    lastViewedAt: null,
    showTitles: ONBOARDING_THOUGHTS.some((thought) =>
      Boolean(thought.title.trim())
    ),
    isSeed: false,
  };
  const thoughts = ONBOARDING_THOUGHTS.map((def) =>
    thoughtFromDef(def, note.id, createdAt)
  );

  await insertNoteQuery(db, note);
  await insertThoughtsQuery(db, thoughts);
};
