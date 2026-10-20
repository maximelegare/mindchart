import * as FileSystem from "expo-file-system/legacy";
import { probeImportedMindChartDatabase } from "@repo/sqlite";
import { writeDbBytesToUri } from "./workspaceExportZip";
import { WorkspaceExportIncompatibleDatabaseError } from "./workspaceExportErrors";

/**
 * After the export password has unlocked the SQLCipher key, confirm the
 * imported file is a MindChart database via SQLite `application_id` in the
 * file header. Does not inspect tables. Throws before any workspace is created.
 */
export const verifyImportedWorkspaceDatabase = async (
  dbBytes: Uint8Array,
  sqlcipherKey: string
): Promise<void> => {
  const dir = `${FileSystem.cacheDirectory}workspace-import-verify`;
  const name = `probe-${Date.now()}.db`;
  const uri = `${dir}/${name}`;

  try {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    await writeDbBytesToUri(uri, dbBytes);

    const compatible = probeImportedMindChartDatabase({
      name,
      location: dir,
      encryptionKey: sqlcipherKey,
    });

    if (!compatible) {
      throw new WorkspaceExportIncompatibleDatabaseError();
    }
  } finally {
    await FileSystem.deleteAsync(dir, { idempotent: true });
  }
};
