import type { FolderEmbedding } from "@repo/zod-schemas";

import type { EmbedFn } from "./generateThoughtEmbeddings";

export type FolderEmbeddingSource = {
  id: string;
  text: string;
};

export const collectFolderEmbeddingSources = (
  folders: Array<{ id: string; label: string }> = []
): FolderEmbeddingSource[] => {
  const byId = new Map<string, FolderEmbeddingSource>();

  for (const folder of folders) {
    const text = folder.label.trim();
    if (!folder.id || !text) continue;
    byId.set(folder.id, { id: folder.id, text });
  }

  return Array.from(byId.values());
};

export const generateFolderEmbeddings = async (
  folders: FolderEmbeddingSource[],
  embed: EmbedFn
): Promise<FolderEmbedding[]> => {
  const embeddings: FolderEmbedding[] = [];

  for (const folder of folders) {
    const textToEmbed = folder.text.trim();
    if (!textToEmbed) continue;

    const vector = await embed(textToEmbed, "document");
    const floatArray =
      vector instanceof Float32Array
        ? vector.slice()
        : new Float32Array(vector);

    embeddings.push({
      folderId: folder.id,
      embedding: floatArray.buffer as unknown as FolderEmbedding["embedding"],
    });
  }

  return embeddings;
};
