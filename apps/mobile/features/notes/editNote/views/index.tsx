import { NoteEditor } from "../components/noteEditor";

export const EditNoteFeature = ({
  noteId,
  setOpen,
}: {
  noteId: string;
  setOpen: (open: boolean) => void;
}) => {
  return <NoteEditor noteId={noteId} setOpen={setOpen} />;
};
