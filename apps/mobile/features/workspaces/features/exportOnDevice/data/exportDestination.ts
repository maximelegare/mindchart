import { Directory } from "expo-file-system";
import RNBlobUtil from "react-native-blob-util";
import { workspaceExportFilesDestinationLabel } from "@/features/workspaces/workspaceModalLabels";

export type ExportDestination = {
  uri: string;
  label: string;
};

const labelFromUri = (uri: string): string => {
  try {
    const decoded = decodeURIComponent(uri);
    const afterTree = decoded.split("tree/").pop() ?? decoded;
    const name = afterTree.split("/").filter(Boolean).pop() ?? afterTree;
    const cleaned = name.replace(/\+/g, " ").replace(/:/g, " ").trim();
    return cleaned || workspaceExportFilesDestinationLabel();
  } catch {
    return workspaceExportFilesDestinationLabel();
  }
};

export const defaultWorkspaceExportName = (workspaceName: string): string => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const base = workspaceName.trim() || "workspace";
  return `${base} ${year}-${month}-${day}`;
};

export const sanitizeExportFileName = (name: string): string => {
  const trimmed = name.trim() || "workspace";
  return trimmed.replace(/[\\/:*?"<>|]/g, "_");
};

export const ensureZipExtension = (name: string): string =>
  name.toLowerCase().endsWith(".zip") ? name : `${name}.zip`;

const filePathFromUri = (uri: string): string =>
  uri.startsWith("file://") ? uri.replace("file://", "") : uri;

export const pickExportDestination =
  async (): Promise<ExportDestination | null> => {
    try {
      const directory = await Directory.pickDirectoryAsync();
      return {
        uri: directory.uri,
        label: labelFromUri(directory.uri),
      };
    } catch {
      return null;
    }
  };

export const saveExportFile = async (
  sourceUri: string,
  fileName: string,
  destination: ExportDestination
): Promise<void> => {
  const directory = new Directory(destination.uri);
  const nameWithoutExt = fileName.replace(/\.zip$/i, "");
  const destFile = directory.createFile(nameWithoutExt, "application/zip");
  const base64 = await RNBlobUtil.fs.readFile(
    filePathFromUri(sourceUri),
    "base64"
  );
  destFile.write(base64, { encoding: "base64" });
};
