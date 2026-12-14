import {
  Embedding,
  Folder,
  FolderEmbedding,
  Note,
  Thought,
  TitleContentEmbedding,
} from "@repo/zod-schemas";
import { seedFormatNote } from "./utils/seedFormatNote";
import { useGenerateLocalEmbeddingsService } from "../features/embeddings/services/useGenerateLocalEmbeddingService";
import {
  getAllFoldersQuery,
  getOPDatabase,
  isAreaFolderPath,
  seedDatabaseQuery,
  clearSeedDataQuery,
} from "@repo/sqlite";
import { AREA_COLORS } from "@/features/contentList/data/areaColors";
import { AREA_ICONS } from "@/features/contentList/data/areaIcons";
import { ServiceResponse } from "@/api/utils/responseObject";
import { seedFolders, seedNotes } from "./parsedSeedData";
import {
  attachSeedFoldersToExistingAreas,
  remapSeedFolderId,
} from "./utils/attachSeedFoldersToExistingAreas";

const useSeedDatabaseService = () => {
  const { generateEmbeddings } = useGenerateLocalEmbeddingsService();

  const seedDatabaseService = async (numberOfNotes: number) => {
    if (numberOfNotes > seedNotes.length) {
      throw new Error(
        `Enter a number less than or equal to ${seedNotes.length}`
      );
    }

    const db = getOPDatabase();
    const formatedNotes = seedNotes
      .slice(0, numberOfNotes)
      .map((note) => seedFormatNote(note));
    const formatedStructuredData = formatedNotes.reduce(
      (acc, { note, thoughts }) => {
        acc.notes.push(note);
        acc.thoughts.push(...thoughts);
        return acc;
      },
      { notes: [] as Note[], thoughts: [] as Thought[] }
    );

    try {
      const thoughtEmbeddings: Embedding[] = [];
      const titleEmbeddings: TitleContentEmbedding[] = [];
      for (const { note, thoughts } of formatedNotes) {
        const generated = await generateEmbeddings({ thoughts, notes: [note] });
        thoughtEmbeddings.push(...generated.thoughts);
        titleEmbeddings.push(...generated.titles);
      }

      const existingFolders = (await getAllFoldersQuery(db)) ?? [];
      const { foldersToInsert, folderIdMap } = attachSeedFoldersToExistingAreas(
        seedFolders,
        existingFolders
      );

      for (const note of formatedStructuredData.notes) {
        note.folderId = remapSeedFolderId(note.folderId, folderIdMap);
      }

      let areaColorIndex = 0;
      let areaIconIndex = 0;
      const folders: Folder[] = foldersToInsert.map((folder) => ({
        id: folder.id,
        path: folder.path,
        label: folder.label,
        color: isAreaFolderPath(folder.path)
          ? AREA_COLORS[areaColorIndex++ % AREA_COLORS.length]
          : null,
        icon: isAreaFolderPath(folder.path)
          ? AREA_ICONS[areaIconIndex++ % AREA_ICONS.length]
          : null,
        createdAt: new Date().toISOString(),
      }));
      const folderGenerated = await generateEmbeddings({ folders });
      const folderEmbeddings: FolderEmbedding[] = folderGenerated.folders;

      await seedDatabaseQuery(db, {
        notes: formatedStructuredData.notes,
        thoughts: formatedStructuredData.thoughts,
        embeddings: thoughtEmbeddings,
        titleEmbeddings,
        folderEmbeddings,
        folders,
      });

      return ServiceResponse.success("Database seeded successfully", null);
    } catch (error) {
      console.error(error);
      throw error instanceof Error
        ? error
        : new Error("Failed to seed database");
    }
  };

  const clearSeedDataService = async () => {
    const db = getOPDatabase();
    try {
      await clearSeedDataQuery(db);
      return ServiceResponse.success("Seed data cleared", null);
    } catch (error) {
      console.error(error);
      throw error instanceof Error
        ? error
        : new Error("Failed to clear seed data");
    }
  };

  return { seedDatabaseService, clearSeedDataService };
};

export { useSeedDatabaseService };
