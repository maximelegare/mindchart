import { useCallback } from "react";
import * as DocumentPicker from "expo-document-picker";
import { closeOPDatabase, getActiveDbName } from "@repo/sqlite";
import { storeKeyForWorkspace } from "@/features/workspaces/services/workspaceKeyService";
import { useWorkspaceImportSheet } from "../components/workspaceImportSheet";
import {
  useWorkspacesStore,
  type Workspace,
} from "@/features/workspaces/context/workspacesContext";
import {
  generateWorkspaceId,
  workspaceDbFileName,
} from "@/features/workspaces/utils/workspaceId";
import { writeDbBytesToUri } from "@/features/workspaces/services/workspaceExportZip";
import { getWorkspaceImportErrorMessage } from "@/features/workspaces/services/workspaceExportErrors";
import {
  workspaceImportActiveWorkspaceFallbackName,
  workspaceImportDefaultName,
} from "@/features/workspaces/workspaceModalLabels";
import {
  deleteWorkspaceDatabaseFiles,
  dbPathFor,
  ensureDatabasesDir,
  toFileUri,
} from "@/features/workspaces/utils/workspaceFilePaths";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";

export const useImportWorkspace = () => {
  const { openWorkspaceImportSheet } = useWorkspaceImportSheet();
  const { activateWorkspace } = useWorkSpaces();
  const addWorkspace = useWorkspacesStore((s) => s.addWorkspace);

  const writeImportedDb = useCallback(
    async (dbBytes: Uint8Array, target: Workspace) => {
      await ensureDatabasesDir();

      const state = useWorkspacesStore.getState();
      const isActive = state.activeWorkspaceId === target.id;
      const isOpenFile = getActiveDbName() === target.dbFileName;
      if (isActive || isOpenFile) {
        await closeOPDatabase();
      }

      const destUri = toFileUri(dbPathFor(target));
      await deleteWorkspaceDatabaseFiles(target.dbFileName);
      await writeDbBytesToUri(destUri, dbBytes);

      await activateWorkspace(target);
    },
    [activateWorkspace]
  );

  const applyImport = useCallback(
    async (dbBytes: Uint8Array, sqlcipherKey: string, target: Workspace) => {
      await storeKeyForWorkspace(target.id, sqlcipherKey);
      await writeImportedDb(dbBytes, target);
    },
    [writeImportedDb]
  );

  const importWorkspace = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ["application/zip", "application/x-zip-compressed", "*/*"],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        return { success: false, canceled: true };
      }

      const zipUri = result.assets[0].uri;
      const importState = useWorkspacesStore.getState();
      const hasActive = !!importState.activeWorkspaceId;
      const activeForOverwrite = importState.workspaces.find(
        (w) => w.id === importState.activeWorkspaceId
      );
      return await new Promise<{
        success: boolean;
        workspace?: Workspace;
        canceled?: boolean;
        error?: unknown;
      }>((resolve) => {
        let settled = false;
        const finish = (importResult: {
          success: boolean;
          workspace?: Workspace;
          canceled?: boolean;
          error?: unknown;
        }) => {
          if (settled) return;
          settled = true;
          resolve(importResult);
        };
        openWorkspaceImportSheet({
          zipUri,
          hasActiveWorkspace: hasActive,
          activeWorkspaceName:
            activeForOverwrite?.name ??
            workspaceImportActiveWorkspaceFallbackName(),
          importErrorMessage: getWorkspaceImportErrorMessage,
          onCancel: () => {
            finish({ success: false, canceled: true });
          },
          onComplete: (importResult) => {
            finish(importResult);
          },
          onApplyNew: async (
            { dbBytes, sqlcipherKey },
            { name, color, icon }
          ) => {
            const id = generateWorkspaceId();
            const newWorkspace: Workspace = {
              id,
              name: name.trim() || workspaceImportDefaultName(),
              icon,
              color,
              dbFileName: workspaceDbFileName(id),
              createdAt: Date.now(),
            };
            addWorkspace(newWorkspace);
            await applyImport(dbBytes, sqlcipherKey, newWorkspace);
            return newWorkspace;
          },
          onApplyOverwrite: async ({ dbBytes, sqlcipherKey }) => {
            const active = useWorkspacesStore
              .getState()
              .workspaces.find(
                (w) => w.id === useWorkspacesStore.getState().activeWorkspaceId
              );
            if (!active) {
              throw new Error("No active workspace");
            }
            await applyImport(dbBytes, sqlcipherKey, active);
            return active;
          },
        });
      });
    } catch (error) {
      console.error("Workspace import failed:", error);
      return { success: false, error };
    }
  }, [addWorkspace, applyImport, openWorkspaceImportSheet]);

  return { importWorkspace };
};
