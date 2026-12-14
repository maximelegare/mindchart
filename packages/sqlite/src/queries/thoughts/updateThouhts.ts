import { Thought } from "@repo/zod-schemas";
import { DB } from "../../utils/initialize/getOPDatabase";
import {
  CheckboxContentTable,
  TitleContentTable,
  ThoughtTable,
} from "../../schema.root";
import { eq, sql } from "drizzle-orm";
import {
  deleteContentByIds,
  insertThoughtFts,
  insertTypedContent,
  saveTypedContent,
  updateThoughtFts,
} from "../thoughtContent/typedContent";
import { writeTitleContent } from "../titleContent/writeTitleContent";

const thoughtRow = (thought: Thought, position = 0) => ({
  id: thought.id,
  noteId: thought.noteId,
  type: thought.type,
  contentId: thought.contentId,
  titleContentId: thought.titleContentId!,
  semanticLabel: thought.semanticLabel,
  nlpSourceHash: thought.nlpSourceHash ?? null,
  titleSource: thought.titleSource === "user" ? "user" : "generated",
  categorySource: thought.categorySource === "user" ? "user" : "generated",
  nlpStructureLocked: Boolean(thought.nlpStructureLocked),
  nlpStructureSourceHash: thought.nlpStructureSourceHash ?? null,
  nlpStructureAnchor: thought.nlpStructureAnchor ?? null,
  categoryId: thought.categoryId,
  position: thought.position ?? position,
  isSeed: Boolean(thought.isSeed),
  createdAt: thought.createdAt ?? new Date().toISOString(),
});

export const updateThoughtsQuery = async (
  db: DB,
  data: Array<Thought & { status: "new" | "updated" }>
) => {
  const validData = Array.from(
    new Map(data.filter(Boolean).map((t) => [t.id, t])).values()
  );

  if (validData.length === 0) {
    return { inserted: 0, updated: 0 };
  }

  let inserted = 0;
  let updated = 0;

  try {
    const toInsert = validData.filter((t) => t.status === "new");
    const toUpdate = validData.filter((t) => t.status === "updated");

    for (const [index, thought] of toInsert.entries()) {
      await insertTypedContent(db, thought);
      await writeTitleContent(db, thought);
      await db.insert(ThoughtTable).values(thoughtRow(thought, index));
      await insertThoughtFts(db, thought);
      inserted += 1;
    }

    for (const [index, thought] of toUpdate.entries()) {
      const [existing] = await db
        .select({
          contentId: ThoughtTable.contentId,
          titleContentId: ThoughtTable.titleContentId,
        })
        .from(ThoughtTable)
        .where(eq(ThoughtTable.id, thought.id))
        .limit(1);

      if (!existing) {
        await insertTypedContent(db, thought);
        await writeTitleContent(db, thought);
        await db.insert(ThoughtTable).values(thoughtRow(thought, index));
        await insertThoughtFts(db, thought);
        inserted += 1;
        continue;
      }

      const previousContentId = existing.contentId;
      thought.titleContentId =
        thought.titleContentId || existing.titleContentId;

      if (!previousContentId || previousContentId !== thought.contentId) {
        await insertTypedContent(db, thought);
      } else {
        await saveTypedContent(db, thought);
      }

      await writeTitleContent(db, thought);

      await db
        .update(ThoughtTable)
        .set({
          titleContentId: thought.titleContentId,
          semanticLabel: thought.semanticLabel,
          nlpSourceHash: thought.nlpSourceHash ?? null,
          titleSource: thought.titleSource === "user" ? "user" : "generated",
          categorySource:
            thought.categorySource === "user" ? "user" : "generated",
          nlpStructureLocked: Boolean(thought.nlpStructureLocked),
          nlpStructureSourceHash: thought.nlpStructureSourceHash ?? null,
          nlpStructureAnchor: thought.nlpStructureAnchor ?? null,
          categoryId: thought.categoryId,
          type: thought.type,
          contentId: thought.contentId,
          position: thought.position ?? index,
        })
        .where(eq(ThoughtTable.id, thought.id));
      await updateThoughtFts(db, thought);

      if (previousContentId && previousContentId !== thought.contentId) {
        await deleteContentByIds(db, [previousContentId]);
      }
      updated += 1;
    }

    return {
      inserted,
      updated,
      total: inserted + updated,
    };
  } catch (error) {
    console.error("updateThoughtsQuery failed:", error);
    throw error;
  }
};

export const updateThoughtCompletionQuery = async (
  db: DB,
  data: { id: string; isCompleted: boolean }
) => {
  const [thought] = await db
    .select({ contentId: ThoughtTable.contentId, type: ThoughtTable.type })
    .from(ThoughtTable)
    .where(eq(ThoughtTable.id, data.id))
    .limit(1);
  if (!thought || thought.type !== "checkbox") return;
  await db
    .update(CheckboxContentTable)
    .set({ checked: data.isCompleted })
    .where(eq(CheckboxContentTable.id, thought.contentId));
};

export const updateThoughtCategoryQuery = async (
  db: DB,
  data: { id: string; categoryId: string }
) => {
  await db
    .update(ThoughtTable)
    .set({
      categoryId: data.categoryId || "uncategorized",
      categorySource: "user",
    })
    .where(eq(ThoughtTable.id, data.id));
};

export const updateThoughtNlpQuery = async (
  db: DB,
  data: Array<{
    id: string;
    semanticLabel?: string;
    categoryId?: string;
    title?: string;
    nlpSourceHash?: string;
    titleSource?: string;
    categorySource?: string;
    nlpStructureLocked?: boolean;
    nlpStructureSourceHash?: string | null;
    nlpStructureAnchor?: Float32Array | null;
  }>
) => {
  for (const row of data) {
    const patch: {
      semanticLabel?: string;
      categoryId?: string;
      nlpSourceHash?: string | null;
      titleSource?: string;
      categorySource?: string;
      nlpStructureLocked?: boolean;
      nlpStructureSourceHash?: string | null;
      nlpStructureAnchor?: Float32Array | null;
    } = {};
    if (row.semanticLabel != null) patch.semanticLabel = row.semanticLabel;
    if (row.categoryId != null) patch.categoryId = row.categoryId;
    if (row.nlpSourceHash != null) patch.nlpSourceHash = row.nlpSourceHash;
    if (row.titleSource != null) patch.titleSource = row.titleSource;
    if (row.categorySource != null) patch.categorySource = row.categorySource;
    if (row.nlpStructureLocked != null) {
      patch.nlpStructureLocked = row.nlpStructureLocked;
    }
    if (row.nlpStructureSourceHash !== undefined) {
      patch.nlpStructureSourceHash = row.nlpStructureSourceHash;
    }
    if (row.nlpStructureAnchor !== undefined) {
      patch.nlpStructureAnchor = row.nlpStructureAnchor;
    }
    if (Object.keys(patch).length > 0) {
      await db
        .update(ThoughtTable)
        .set(patch)
        .where(eq(ThoughtTable.id, row.id));
    }

    if (row.title != null) {
      const [existing] = await db
        .select({ titleContentId: ThoughtTable.titleContentId })
        .from(ThoughtTable)
        .where(eq(ThoughtTable.id, row.id))
        .limit(1);
      if (existing?.titleContentId) {
        await db
          .update(TitleContentTable)
          .set({
            text: row.title,
            embeddingStatus: "pending",
          })
          .where(eq(TitleContentTable.id, existing.titleContentId));
      }
      await db.run(sql`
        UPDATE thought_fts
        SET title = ${row.title}
        WHERE id = ${row.id}
      `);
    }

    if (row.semanticLabel != null) {
      await db.run(sql`
        UPDATE thought_fts
        SET semantic_label = ${row.semanticLabel}
        WHERE id = ${row.id}
      `);
    }
  }
};
