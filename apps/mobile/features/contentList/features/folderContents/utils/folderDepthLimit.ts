import {
  canCreateChildFolder,
  canMoveFolderTo,
  HARD_MAX_FOLDER_DEPTH,
  MAX_FOLDER_DEPTH,
} from "@repo/sqlite";
import { useGraphSettingsPreferences } from "@/features/settings/context/graph";

export const getActiveFolderDepthLimit = () =>
  useGraphSettingsPreferences.getState().limitFolderDepth
    ? MAX_FOLDER_DEPTH
    : HARD_MAX_FOLDER_DEPTH;

export const canCreateChildFolderNow = (parentPath: string | null) =>
  canCreateChildFolder(parentPath, getActiveFolderDepthLimit());

export const canMoveFolderToNow = (
  folderPath: string,
  newParentPath: string | null,
  allPaths: string[]
) =>
  canMoveFolderTo(
    folderPath,
    newParentPath,
    allPaths,
    getActiveFolderDepthLimit()
  );

export const useFolderDepthLimit = () => {
  const limitFolderDepth = useGraphSettingsPreferences(
    (state) => state.limitFolderDepth
  );
  return limitFolderDepth ? MAX_FOLDER_DEPTH : HARD_MAX_FOLDER_DEPTH;
};

export const useCanCreateChildFolder = (parentPath: string | null) => {
  const maxDepth = useFolderDepthLimit();
  return canCreateChildFolder(parentPath, maxDepth);
};
