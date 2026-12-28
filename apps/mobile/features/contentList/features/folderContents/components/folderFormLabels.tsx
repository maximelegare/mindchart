import { fbs } from "fbtee";

export type FolderFormMode = "create" | "edit";
export type FolderFormKind = "folder" | "area";

export function FolderFormTitle({
  mode,
  kind = "folder",
}: {
  mode: FolderFormMode;
  kind?: FolderFormKind;
}) {
  if (kind === "area") {
    if (mode === "create") {
      return <fbt desc="Folder form title: create an area">Create an Area</fbt>;
    }
    return <fbt desc="Folder form title: edit area">Edit Area</fbt>;
  }

  if (mode === "create") {
    return <fbt desc="Folder form title: new folder">New folder</fbt>;
  }

  return <fbt desc="Folder form title: edit folder">Edit folder</fbt>;
}

export function folderBreadcrumbRootLabel() {
  return fbs("Root", "Breadcrumb label for root folder");
}

export function folderNestingLimitErrorMessage() {
  return fbs(
    "This folder is already at the maximum nesting depth.",
    "Error when folder nesting exceeds the active depth limit"
  );
}

export function folderFormMaximumDepthAlertTitle() {
  return fbs("Maximum depth", "Alert title when folder nesting limit reached");
}

export function FolderFormNameLabel() {
  return <fbt desc="Folder form field label: name">Name</fbt>;
}

export function folderFormNamePlaceholder(kind: FolderFormKind = "folder") {
  if (kind === "area") {
    return fbs("Area name", "Folder form name input placeholder for an Area");
  }
  return fbs("Folder name", "Folder form name input placeholder");
}

export function FolderFormColorLabel() {
  return <fbt desc="Folder form field label: color">Color</fbt>;
}

export function FolderFormIconLabel() {
  return <fbt desc="Folder form field label: icon">Icon</fbt>;
}

export function folderFormNameRequiredError() {
  return fbs("Name is required", "Folder form validation: name required");
}

export function FolderFormCancelLabel() {
  return <fbt desc="Folder form cancel button">Cancel</fbt>;
}

export function FolderFormCreateButtonLabel() {
  return <fbt desc="Folder form create button">Create</fbt>;
}

export function FolderFormSaveButtonLabel() {
  return <fbt desc="Folder form save button">Save</fbt>;
}

export function FolderFormCreatingButtonLabel() {
  return <fbt desc="Folder form creating in progress">Creating…</fbt>;
}

export function FolderFormSavingButtonLabel() {
  return <fbt desc="Folder form saving in progress">Saving…</fbt>;
}

export function folderFormCreateFailedAlertTitle() {
  return fbs("Create failed", "Alert title when folder creation fails");
}

export function folderFormEditFailedAlertTitle() {
  return fbs("Edit failed", "Alert title when folder edit fails");
}
