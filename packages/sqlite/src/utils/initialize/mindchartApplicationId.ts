import {
  open,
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

type OpenSqliteFileParams = {
  name: string;
  location: string;
  encryptionKey: string;
};

const withOpenedSqliteFile = <T>(
  params: OpenSqliteFileParams,
  fn: (raw: SQLiteDatabase) => T
): T => {
  let raw: SQLiteDatabase | null = null;
  try {
    raw = open({
      name: params.name,
      location: params.location,
      encryptionKey: params.encryptionKey,
    });
    return fn(raw);
  } finally {
    try {
      raw?.close();
    } catch {
      // Ignore close errors so callers can still clean up the temp file.
    }
  }
};

/**
 * Read-only compatibility probe. Opens a SQLCipher file with the given key
 * and checks `PRAGMA application_id`. Does not write the marker and does not
 * touch the app's workspace singleton.
 */
export const probeImportedMindChartDatabase = (
  params: OpenSqliteFileParams
): boolean => {
  try {
    return withOpenedSqliteFile(params, isMindChartDatabase);
  } catch {
    return false;
  }
};
