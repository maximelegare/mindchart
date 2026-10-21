import * as FileSystem from "expo-file-system/legacy";
import {
  getDbLocation,
  IMPORT_PROBE_DB_NAME,
  probeImportedMindChartDatabase,
  unencryptedBytesAreMindChartDatabase,
} from "@repo/sqlite";
import { writeDbBytesToUri } from "./workspaceExportZip";
import { WorkspaceExportIncompatibleDatabaseError } from "./workspaceExportErrors";
import {
  deleteWorkspaceDatabaseFiles,
  toFileUri,
  toNativePath,
} from "../utils/workspaceFilePaths";

/**
 * After the export password has unlocked the SQLCipher key, confirm the
 * imported file is a MindChart database via SQLite `application_id` in the
 * file header. Does not inspect tables. Throws before any workspace is created.
 */
export const verifyImportedWorkspaceDatabase = async (
  dbBytes: Uint8Array,
  sqlcipherKey: string
): Promise<void> => {
  const dir = getDbLocation();
  const dirInfo = await FileSystem.getInfoAsync(toFileUri(dir));
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(toFileUri(dir), {
      intermediates: true,
    });
  }

  if (unencryptedBytesAreMindChartDatabase(dbBytes) === false) {
    throw new WorkspaceExportIncompatibleDatabaseError();
  }

  const uri = toFileUri(`${toNativePath(dir)}/${IMPORT_PROBE_DB_NAME}`);

  try {
    await deleteWorkspaceDatabaseFiles(IMPORT_PROBE_DB_NAME);
    await writeDbBytesToUri(uri, dbBytes);

    const compatible = probeImportedMindChartDatabase({
      name: IMPORT_PROBE_DB_NAME,
      encryptionKey: sqlcipherKey,
    });

    if (!compatible) {
      throw new WorkspaceExportIncompatibleDatabaseError();
    }
  } finally {
    await deleteWorkspaceDatabaseFiles(IMPORT_PROBE_DB_NAME);
  }
};
