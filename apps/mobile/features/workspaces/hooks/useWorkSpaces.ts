import {
  closeOPDatabase,
  removeDatabaseFile,
  runMigrations,
  setActiveWorkspace as setActiveWorkspaceDb,
  setWorkspaceEncryptionKey,
} from "@repo/sqlite";
import {
  createKeyForWorkspace,
  deleteKeyForWorkspace,
  getKeyForWorkspace,
} from "@/features/workspaces/services/workspaceKeyService";
import { WorkspaceKeyMissingError } from "@/features/workspaces/services/workspaceKeyErrors";
import { useCallback, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import {
  useWorkspacesStore,
  type Workspace,
} from "../context/workspacesContext";
import { generateWorkspaceId, workspaceDbFileName } from "../utils/workspaceId";
import { ensureDatabasesDir } from "../utils/workspaceFilePaths";

export type { Workspace } from "../context/workspacesContext";

export const useWorkSpaces = () => {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  const workspaces = useWorkspacesStore((s) => s.workspaces);
  const activeWorkspaceId = useWorkspacesStore((s) => s.activeWorkspaceId);
  const addWorkspace = useWorkspacesStore((s) => s.addWorkspace);
  const removeWorkspaceFromStore = useWorkspacesStore((s) => s.removeWorkspace);
  const updateWorkspace = useWorkspacesStore((s) => s.updateWorkspace);
  const setActiveWorkspaceId = useWorkspacesStore(
    (s) => s.setActiveWorkspaceId
  );
  const bumpDbEpoch = useWorkspacesStore((s) => s.bumpDbEpoch);

  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);

  const resetCaches = useCallback(async () => {
    // `queryClient.clear()` removes queries from the cache entirely, which
    // means a subsequent `refetchQueries({ type: "active" })` finds nothing
    // to refetch — leaving mounted observers (e.g. NotesListFeature) stuck
    // showing stale data until they are invalidated some other way.
    // `resetQueries()` resets each query to its initial state AND refetches
    // active observers — exactly the workspace-switch semantics we want.
    await queryClient.resetQueries();
  }, [queryClient]);

  /**
   * Point the SQLite singleton at the given workspace's file, run any
   * pending migrations on it, and only THEN refresh react-query caches
   * so screens never query an unmigrated DB.
   */
  const activateWorkspace = useCallback(
    async (workspace: Workspace) => {
      const key = await getKeyForWorkspace(workspace.id);
      if (!key) {
        throw new WorkspaceKeyMissingError(workspace.id);
      }

      await closeOPDatabase();
      await setActiveWorkspaceDb(workspace.dbFileName);
      setWorkspaceEncryptionKey(key);
      // Critical: migrations must complete BEFORE any consumer query fires.
      // Otherwise refetchQueries({type:"active"}) below races migrate() and
      // observed queries hit a tableless DB.
      await runMigrations();
      setActiveWorkspaceId(workspace.id);
      bumpDbEpoch();
      await resetCaches();
    },
    [bumpDbEpoch, resetCaches, setActiveWorkspaceId]
  );

  const createWorkspace = useCallback(
    async (
      name: string,
      options?: { icon?: string; color?: [string, string] }
    ): Promise<Workspace> => {
      setLoading(true);
      try {
        const id = generateWorkspaceId();
        const workspace: Workspace = {
          id,
          name: name.trim() || "Untitled Workspace",
          icon: options?.icon,
          color: options?.color,
          dbFileName: workspaceDbFileName(id),
          createdAt: Date.now(),
        };
        await ensureDatabasesDir();
        await createKeyForWorkspace(id);
        addWorkspace(workspace);
        await activateWorkspace(workspace);
        return workspace;
      } finally {
        setLoading(false);
      }
    },
    [activateWorkspace, addWorkspace]
  );

  const switchWorkspace = useCallback(
    async (id: string) => {
      const target = useWorkspacesStore
        .getState()
        .workspaces.find((w) => w.id === id);
      if (!target) return;
      if (target.id === useWorkspacesStore.getState().activeWorkspaceId) return;
      setLoading(true);
      try {
        await activateWorkspace(target);
      } finally {
        setLoading(false);
      }
    },
    [activateWorkspace]
  );

  const renameWorkspace = useCallback(
    async (
      id: string,
      name: string,
      options?: { icon?: string; color?: [string, string] }
    ) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      updateWorkspace(id, {
        name: trimmed,
        ...(options?.icon !== undefined ? { icon: options.icon } : {}),
        ...(options?.color !== undefined ? { color: options.color } : {}),
      });
    },
    [updateWorkspace]
  );

  const deleteWorkspace = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const state = useWorkspacesStore.getState();
        const target = state.workspaces.find((w) => w.id === id);
        if (!target) return;

        const isActive = state.activeWorkspaceId === id;
        if (isActive) {
          await closeOPDatabase();
        }
        await removeDatabaseFile(target.dbFileName);
        await deleteKeyForWorkspace(id);
        removeWorkspaceFromStore(id);

        if (isActive) {
          const remaining = useWorkspacesStore.getState().workspaces;
          const next = remaining[0];
          if (next) {
            await activateWorkspace(next);
          } else {
            setActiveWorkspaceId(null);
            bumpDbEpoch();
            await resetCaches();
          }
        }
      } finally {
        setLoading(false);
      }
    },
    [
      activateWorkspace,
      bumpDbEpoch,
      removeWorkspaceFromStore,
      resetCaches,
      setActiveWorkspaceId,
    ]
  );

  return {
    workspaces,
    activeWorkspaceId,
    activeWorkspace,
    activateWorkspace,
    createWorkspace,
    switchWorkspace,
    deleteWorkspace,
    renameWorkspace,
    loading,
  };
};
