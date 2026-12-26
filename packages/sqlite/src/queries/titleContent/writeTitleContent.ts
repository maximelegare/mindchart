import { eq } from "drizzle-orm";
import { ContentTable, TitleContentTable } from "../../schema.root";
import { generateID } from "../../utils/generareID";
import type { DB } from "../../utils/initialize/getOPDatabase";

export type TitleOwner = {
  title?: string | null;
  titleContentId?: string | null;
};

export const ensureTitleContentId = (owner: TitleOwner): string => {
  if (!owner.titleContentId) {
    owner.titleContentId = generateID();
  }
  return owner.titleContentId;
};

export const writeTitleContent = async (
  db: DB,
  owner: TitleOwner
): Promise<string> => {
  const id = ensureTitleContentId(owner);
  const text = owner.title ?? "";

  await db
    .insert(ContentTable)
    .values({ id, type: "title" })
    .onConflictDoNothing();

  const [existing] = await db
    .select({
      id: TitleContentTable.id,
      text: TitleContentTable.text,
    })
    .from(TitleContentTable)
    .where(eq(TitleContentTable.id, id))
    .limit(1);

  if (!existing) {
    await db.insert(TitleContentTable).values({
      id,
      text,
      embeddingStatus: "pending",
    });
    return id;
  }

  if (existing.text !== text) {
    await db
      .update(TitleContentTable)
      .set({
        text,
        embeddingStatus: "pending",
      })
      .where(eq(TitleContentTable.id, id));
  }

  return id;
};
