import { Thought } from "@repo/zod-schemas/src/schemas";
import { DB } from "../../utils/initialize/getOPDatabase";
import { ThoughtTable } from "../../schema.root";
import { eq } from "drizzle-orm";

export const updateThoughtsQuery = async (db: DB, data: Array<Thought>) =>
  db.transaction(async (tx) => {
    try {
      await Promise.all(
        data.map((thought) =>
          tx
            .update(ThoughtTable)
            .set({
              summary: thought.summary,
              title: thought.title,
              semanticLabel: thought.semanticLabel,
              categoryId: thought.categoryId,
            })
            .where(eq(ThoughtTable.id, thought.id))
        )
      );
    } catch (error) {
      console.error(error);
      throw error;
    }
  });
