import { create } from "zustand";
import { NotesJoinThoughtsParsedJSONPageSchemaModel } from "@repo/zod-schemas";

import { generateID } from "@/utils/genrateID";
import { createEmptyThought } from "@/components/ui/thoughtsEditor";

export type DraftNote = NotesJoinThoughtsParsedJSONPageSchemaModel;

type NoteDraftStore = {
  draft: DraftNote | null;
  setDraft: (draft: DraftNote | null) => void;
  clearDraft: () => void;
};

export const useNoteDraftStore = create<NoteDraftStore>((set) => ({
  draft: null,
  setDraft: (draft) => set({ draft }),
  clearDraft: () => set({ draft: null }),
}));

export const createBlankDraftNote = (
  folderId: string | null = null
): DraftNote => {
  const noteId = generateID();
  const thought = createEmptyThought(noteId);
  thought.semanticLabel = " ";

  return {
    id: noteId,
    titleContentId: generateID(),
    title: "",
    summary: "",
    rawText: "",
    folderId: folderId ?? undefined,
    createdAt: new Date().toISOString(),
    feeling: null,
    locationId: null,
    locationName: null,
    persons: [],
    showTitles: false,
    thoughts: [thought as DraftNote["thoughts"][number]],
  };
};
