export const WORKSPACE_IMPORT_WRONG_PASSWORD_MESSAGE =
  "Incorrect password or recovery passphrase. Enter the export password you used when exporting, or the recovery passphrase you saved in settings.";

export const WORKSPACE_IMPORT_MISSING_METADATA_MESSAGE =
  "This export is missing a metadata file and cannot be imported.";

export const WORKSPACE_IMPORT_MISSING_DATABASE_MESSAGE =
  "This export is missing a workspace database and cannot be imported.";

export const WORKSPACE_IMPORT_INCOMPATIBLE_DATABASE_MESSAGE =
  "This file is not a compatible MindChart workspace.";

export class WorkspaceExportInvalidArchiveError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "WorkspaceExportInvalidArchiveError";
  }
}

export class WorkspaceExportMissingMetadataError extends WorkspaceExportInvalidArchiveError {
  constructor(message = WORKSPACE_IMPORT_MISSING_METADATA_MESSAGE) {
    super(message);
    this.name = "WorkspaceExportMissingMetadataError";
  }
}

export class WorkspaceExportMissingDatabaseError extends WorkspaceExportInvalidArchiveError {
  constructor(message = WORKSPACE_IMPORT_MISSING_DATABASE_MESSAGE) {
    super(message);
    this.name = "WorkspaceExportMissingDatabaseError";
  }
}

export class WorkspaceExportDecryptError extends Error {
  constructor(message = WORKSPACE_IMPORT_WRONG_PASSWORD_MESSAGE) {
    super(message);
    this.name = "WorkspaceExportDecryptError";
  }
}

export class WorkspaceExportIncompatibleDatabaseError extends Error {
  constructor(message = WORKSPACE_IMPORT_INCOMPATIBLE_DATABASE_MESSAGE) {
    super(message);
    this.name = "WorkspaceExportIncompatibleDatabaseError";
  }
}

const errorHasName = (error: unknown, name: string): boolean =>
  error instanceof Error && error.name === name;

/** `instanceof` can fail across Metro bundles; also match by `name`. */
export const isWorkspaceExportDecryptError = (
  error: unknown
): error is WorkspaceExportDecryptError =>
  error instanceof WorkspaceExportDecryptError ||
  errorHasName(error, "WorkspaceExportDecryptError");

export const isWorkspaceExportInvalidArchiveError = (
  error: unknown
): error is WorkspaceExportInvalidArchiveError =>
  error instanceof WorkspaceExportInvalidArchiveError ||
  errorHasName(error, "WorkspaceExportInvalidArchiveError") ||
  errorHasName(error, "WorkspaceExportMissingMetadataError") ||
  errorHasName(error, "WorkspaceExportMissingDatabaseError");

export const isWorkspaceExportMissingMetadataError = (
  error: unknown
): error is WorkspaceExportMissingMetadataError =>
  error instanceof WorkspaceExportMissingMetadataError ||
  errorHasName(error, "WorkspaceExportMissingMetadataError");

export const isWorkspaceExportIncompatibleDatabaseError = (
  error: unknown
): error is WorkspaceExportIncompatibleDatabaseError =>
  error instanceof WorkspaceExportIncompatibleDatabaseError ||
  errorHasName(error, "WorkspaceExportIncompatibleDatabaseError");

export const getWorkspaceImportErrorMessage = (error: unknown): string => {
  if (isWorkspaceExportDecryptError(error)) {
    return WORKSPACE_IMPORT_WRONG_PASSWORD_MESSAGE;
  }
  if (isWorkspaceExportMissingMetadataError(error)) {
    return WORKSPACE_IMPORT_MISSING_METADATA_MESSAGE;
  }
  if (isWorkspaceExportIncompatibleDatabaseError(error)) {
    return WORKSPACE_IMPORT_INCOMPATIBLE_DATABASE_MESSAGE;
  }
  if (isWorkspaceExportInvalidArchiveError(error)) {
    return error.message;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return "Import failed. Please try again.";
};
