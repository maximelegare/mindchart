import { FolderTable } from "../../schema.root";
import { DEFAULT_AREAS } from "../../data/defaultAreas";
import { generateID } from "../generareID";
import { buildRootFolderPath } from "../../queries/folders/folderPath";
import { getOPDatabase } from "./getOPDatabase";

/**
 * Insert the starter areas when this workspace has no folders yet
 * (first launch / new workspace). Skips if any folder already exists.
 */
export const ensureDefaultAreas = async () => {
  const db = getOPDatabase();
  const existing = await db
    .select({ id: FolderTable.id })
    .from(FolderTable)
    .limit(1);
  if (existing.length > 0) return;

  const base = Date.now();
  await db.insert(FolderTable).values(
    DEFAULT_AREAS.map((area, index) => {
      const id = generateID();
      return {
        id,
        path: buildRootFolderPath(id),
        label: area.label,
        color: area.color,
        icon: area.icon,
        embeddingStatus: "pending" as const,
        isSeed: false,
        createdAt: new Date(base + index).toISOString(),
      };
    })
  );
};
