import { upsertFolderEmbeddings } from "@/api/endpoints/embeddings";
import { runWithAi } from "@/features/aiManager/services/aiEngineRegistry";
import { embedText } from "@/features/llama/utils/embedText";

import {
  collectFolderEmbeddingSources,
  generateFolderEmbeddings,
} from "./generateFolderEmbeddings";

export const persistFolderEmbeddings = async (
  folders: Array<{ id: string; label: string }>
) => {
  try {
    const generated = await runWithAi(
      "embeddings",
      async (state) => {
        if (!state.ready) return [];
        return generateFolderEmbeddings(
          collectFolderEmbeddingSources(folders),
          embedText
        );
      },
      { optional: true }
    );
    if (generated && generated.length > 0) {
      await upsertFolderEmbeddings(generated);
    }
  } catch (error) {
    console.warn("Folder embeddings skipped:", error);
  }
};
