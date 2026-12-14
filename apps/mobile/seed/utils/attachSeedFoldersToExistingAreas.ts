import { getFolderIdsFromPath, isAreaFolderPath } from "@repo/sqlite";
import type { Folder } from "@repo/zod-schemas";

type SeedFolder = {
  id: string;
  path: string;
  label: string;
  color?: string;
  icon?: string;
};

const normalizeAreaLabel = (label: string) => {
  const trimmed = label.trim().toLowerCase();
  if (trimmed === "finances") return "finance";
  return trimmed;
};

/**
 * Reuse first-launch areas instead of inserting a second Work/Personal/etc.
 * Nested seed folders are rewritten to sit under the existing area ids.
 */
export const attachSeedFoldersToExistingAreas = (
  seedFolders: SeedFolder[],
  existingFolders: Folder[]
): {
  foldersToInsert: SeedFolder[];
  folderIdMap: Map<string, string>;
} => {
  const existingAreas = existingFolders.filter((folder) =>
    isAreaFolderPath(folder.path)
  );
  const areaByLabel = new Map<string, Folder>();
  for (const area of existingAreas) {
    areaByLabel.set(normalizeAreaLabel(area.label), area);
  }

  const folderIdMap = new Map<string, string>();
  const foldersToInsert: SeedFolder[] = [];

  for (const folder of seedFolders) {
    if (isAreaFolderPath(folder.path)) {
      const match = areaByLabel.get(normalizeAreaLabel(folder.label));
      if (match) {
        folderIdMap.set(folder.id, match.id);
        continue;
      }
    }
    foldersToInsert.push(folder);
  }

  const remapped = foldersToInsert.map((folder) => {
    const ids = getFolderIdsFromPath(folder.path).map(
      (id) => folderIdMap.get(id) ?? id
    );
    return {
      ...folder,
      path: `/${ids.join("/")}`,
    };
  });

  return { foldersToInsert: remapped, folderIdMap };
};

export const remapSeedFolderId = (
  folderId: string | null | undefined,
  folderIdMap: Map<string, string>
): string | undefined => {
  if (!folderId) return folderId ?? undefined;
  return folderIdMap.get(folderId) ?? folderId;
};
