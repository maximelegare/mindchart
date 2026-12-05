import { useCallback } from "react";
import * as FileSystem from "expo-file-system/legacy";
import { useSettingsController } from "@/api/controllers/useSettingsController";
import { assertKeyExists } from "@/features/workspaces/services/workspaceKeyService";
import { useWorkspacesStore } from "@/features/workspaces/context/workspacesContext";
import { buildExportMetadata } from "@/features/workspaces/services/workspaceExportCrypto";
import { useSecuritySettingsPreferences } from "@/features/settings/context/security";
import { getRecoveryExportMaterial } from "@/features/settings/features/recoveryPassword/services/recoveryPassphraseService";
import { buildWorkspaceExportZip } from "@/features/workspaces/services/workspaceExportZip";
import {
  dbPathFor,
  toFileUri,
  toNativePath,
} from "@/features/workspaces/utils/workspaceFilePaths";
import {
  ensureZipExtension,
  saveExportFile,
  sanitizeExportFileName,
  type ExportDestination,
} from "../data/exportDestination";

export const useExportWorkspace = () => {
  const { useExportDatabaseMutation } = useSettingsController();
  const { mutateAsync: exportDatabaseAsync } = useExportDatabaseMutation();

  const exportWorkspace = useCallback(
    async (
      id: string,
      {
        password,
        fileName,
        destination,
      }: {
        password: string;
        fileName: string;
        destination: ExportDestination;
      }
    ) => {
      let dbCacheUri: string | null = null;
      let zipUri: string | null = null;
      try {
        const state = useWorkspacesStore.getState();
        const target = state.workspaces.find((w) => w.id === id);
        const isActive = state.activeWorkspaceId === target?.id;
        if (!target) {
          return { success: false, error: new Error("No workspace selected") };
        }

        const hexKey = await assertKeyExists(target.id);

        let recoveryMaterial;
        if (
          useSecuritySettingsPreferences.getState().recoveryPassphraseEnabled
        ) {
          recoveryMaterial = await getRecoveryExportMaterial();
          if (!recoveryMaterial) {
            throw new Error("Re-enable recovery passphrase in settings.");
          }
        }
        const metadata = await buildExportMetadata(
          hexKey,
          password,
          recoveryMaterial
        );

        const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
        dbCacheUri = `${FileSystem.cacheDirectory}workspace-export-${timestamp}.db`;

        if (isActive) {
          const sqlitePath = toNativePath(dbCacheUri);
          await exportDatabaseAsync(sqlitePath);
          const dbInfo = await FileSystem.getInfoAsync(dbCacheUri);
          if (!dbInfo.exists || !("size" in dbInfo) || !dbInfo.size) {
            throw new Error("Database snapshot was not created");
          }
        } else {
          const fromPath = toFileUri(dbPathFor(target));
          await FileSystem.copyAsync({ from: fromPath, to: dbCacheUri });
        }

        zipUri = await buildWorkspaceExportZip(dbCacheUri, metadata);
        const zipFileName = ensureZipExtension(
          sanitizeExportFileName(fileName)
        );
        await saveExportFile(zipUri, zipFileName, destination);
        return { success: true };
      } catch (error) {
        console.error("Workspace export failed:", error);
        return { success: false, error };
      } finally {
        if (dbCacheUri) {
          await FileSystem.deleteAsync(dbCacheUri, { idempotent: true });
        }
        if (zipUri) {
          await FileSystem.deleteAsync(zipUri, { idempotent: true });
        }
      }
    },
    [exportDatabaseAsync]
  );

  return { exportWorkspace };
};
