import { NoteEditor } from "../components/noteEditor";

export const EditNoteFeature = ({ noteId }: { noteId: string }) => {
  return <NoteEditor noteId={noteId} />;
};
