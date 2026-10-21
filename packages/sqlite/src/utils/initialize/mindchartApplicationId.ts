import {
  type QueryResult,
  type SQLiteDatabase,
} from "@op-engineering/op-sqlite";

/**
 * SQLite `PRAGMA application_id` — a 32-bit value stored in the database
 * file header, not in any table. Import uses this to recognize a MindChart
 * workspace without depending on schema.
 *
 * Four-byte ASCII "MCHT".
 */
export const MINDCHART_SQLITE_APPLICATION_ID = 0x4d434854;

const SQLITE_MAGIC = "SQLite format 3";

/**
 * Read `application_id` from an unencrypted SQLite file header.
 * Returns null when the bytes are SQLCipher (or not SQLite) so the header
 * is not readable without the key.
 */
export const readUnencryptedSqliteApplicationId = (
  bytes: Uint8Array
): number | null => {
  if (bytes.length < 72) return null;
  for (let i = 0; i < SQLITE_MAGIC.length; i++) {
    if (bytes[i] !== SQLITE_MAGIC.charCodeAt(i)) return null;
  }
  return (
    ((bytes[68]! << 24) |
      (bytes[69]! << 16) |
      (bytes[70]! << 8) |
      bytes[71]!) >>
    0
  );
};

/** false = readable SQLite that is not MindChart. null = encrypted / unknown. */
export const unencryptedBytesAreMindChartDatabase = (
  bytes: Uint8Array
): boolean | null => {
  const id = readUnencryptedSqliteApplicationId(bytes);
  if (id === null) return null;
  return id === MINDCHART_SQLITE_APPLICATION_ID;
};

const firstRowValue = (result: QueryResult): unknown => {
  const rows = result.rows as unknown;
  if (Array.isArray(rows)) {
    return valueFromRow(rows[0]);
  }
  if (rows && typeof rows === "object") {
    const bag = rows as {
      _array?: unknown[];
      item?: (index: number) => unknown;
    };
    if (Array.isArray(bag._array)) {
      return valueFromRow(bag._array[0]);
    }
    if (typeof bag.item === "function") {
      return valueFromRow(bag.item(0));
    }
  }
  return undefined;
};

const valueFromRow = (row: unknown): unknown => {
  if (row == null) return undefined;
  if (typeof row === "number" || typeof row === "string") return row;
  if (Array.isArray(row)) return row[0];
  if (typeof row === "object") {
    const rec = row as Record<string, unknown>;
    if ("application_id" in rec) return rec.application_id;
    const values = Object.values(rec);
    return values[0];
  }
  return row;
};

export const readSqliteApplicationId = (raw: SQLiteDatabase): number => {
  const result = raw.executeSync("PRAGMA application_id;");
  const n = Number(firstRowValue(result));
  return Number.isFinite(n) ? n : 0;
};

export const isMindChartDatabase = (raw: SQLiteDatabase): boolean =>
  readSqliteApplicationId(raw) === MINDCHART_SQLITE_APPLICATION_ID;

export const ensureMindChartApplicationId = (raw: SQLiteDatabase): void => {
  if (isMindChartDatabase(raw)) return;
  raw.executeSync(
    `PRAGMA application_id = ${MINDCHART_SQLITE_APPLICATION_ID};`
  );
};

/** Temp file used while checking an import. Not a real workspace. */
export const IMPORT_PROBE_DB_NAME = "_mindchart_import_probe.db";
