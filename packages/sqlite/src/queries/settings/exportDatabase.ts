import {
  ensureActiveMindChartApplicationId,
  type DB,
} from "../../utils/initialize/getOPDatabase";

export const exportDatabaseQuery = async (db: DB, path: string) => {
  try {
    // Stamp the live connection so VACUUM INTO copies application_id.
    // Do not open the snapshot with a second SQLite handle — that can
    // deadlock against this connection during checkpoint.
    ensureActiveMindChartApplicationId();

    // Flush WAL to main database (extra safety)
    await db.run("PRAGMA wal_checkpoint(FULL);");

    // Create a clean snapshot
    await db.run(`VACUUM INTO '${path}';`);

    return path;
  } catch (error) {
    console.error("Database export failed:", error);
    throw error;
  }
};
