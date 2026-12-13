import { eq } from "drizzle-orm";
import { FolderTable } from "../../schema.root";
import { DB } from "../../utils/initialize/getOPDatabase";

export const updateFolderLabelQuery = async (
  db: DB,
  data: {
    id: string;
    label: string;
    color?: string | null;
    icon?: string | null;
  }
) => {
  const [existing] = await db
    .select({ label: FolderTable.label })
    .from(FolderTable)
    .where(eq(FolderTable.id, data.id))
    .limit(1);
  const labelChanged = existing?.label !== data.label;

  await db
    .update(FolderTable)
    .set({
      label: data.label,
      ...(data.color !== undefined ? { color: data.color } : {}),
      ...(data.icon !== undefined ? { icon: data.icon } : {}),
      ...(labelChanged ? { embeddingStatus: "pending" as const } : {}),
    })
    .where(eq(FolderTable.id, data.id));

  return { labelChanged };
};
