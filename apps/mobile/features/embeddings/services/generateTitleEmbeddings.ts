import type { Note, Thought, TitleContentEmbedding } from "@repo/zod-schemas";

import type { EmbedFn } from "./generateThoughtEmbeddings";

export type TitleEmbeddingSource = {
  id: string;
  text: string;
};

export const collectTitleEmbeddingSources = ({
  thoughts = [],
  notes = [],
}: {
  thoughts?: Thought[];
  notes?: Note[];
}): TitleEmbeddingSource[] => {
  const byId = new Map<string, TitleEmbeddingSource>();

  const add = (id?: string | null, text?: string | null) => {
    if (!id) return;
    const trimmed = (text ?? "").trim();
    if (!trimmed) return;
    byId.set(id, { id, text: trimmed });
  };

  for (const thought of thoughts) {
    add(thought.titleContentId, thought.title);
  }
  for (const note of notes) {
    add(note.titleContentId, note.title);
  }

  return Array.from(byId.values());
};

export const generateTitleEmbeddings = async (
  titles: TitleEmbeddingSource[],
  embed: EmbedFn
): Promise<TitleContentEmbedding[]> => {
  const embeddings: TitleContentEmbedding[] = [];

  for (const title of titles) {
    const textToEmbed = title.text.trim();
    if (!textToEmbed) continue;

    const vector = await embed(textToEmbed, "document");
    const floatArray =
      vector instanceof Float32Array
        ? vector.slice()
        : new Float32Array(vector);

    embeddings.push({
      titleContentId: title.id,
      embedding:
        floatArray.buffer as unknown as TitleContentEmbedding["embedding"],
    });
  }

  return embeddings;
};
