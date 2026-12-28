import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { Alert, Pressable, ScrollView, View } from "react-native";
import {
  buildChildFolderPath,
  buildRootFolderPath,
  getFolderIdsFromPath,
  isFolderPathUnder,
} from "@repo/sqlite";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
  useBottomSheet,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui";
import { Button } from "@/components/ui/button";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";
import { useColorScheme } from "@/lib/useColorScheme";
import { Folder } from "@repo/zod-schemas";
import { hsl } from "@/utils/hsl";
import { useControllers } from "@/api/controllers/useControllers";
import { Icon } from "@/components/ui/icons/icon";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { NewFolderButton } from "@/features/contentList/components/optionsBar/components/optionsBar";
import { FolderTree } from "@/features/contentList/components/folderTree/folderTree";
import { useFolderFormSheet } from "@/features/contentList/features/folderContents/components/folderFormSheet";
import {
  folderFormMaximumDepthAlertTitle,
  folderNestingLimitErrorMessage,
} from "@/features/contentList/features/folderContents/components/folderFormLabels";
import { generateID } from "@/utils/genrateID";
import {
  canCreateChildFolderNow,
  useCanCreateChildFolder,
} from "@/features/contentList/features/folderContents/utils/folderDepthLimit";
import { areaTintBackground } from "@/features/contentList/data/areaColors";
import {
  FOLDER_TREE_ROOT_ID,
  FolderSelection,
  filterFoldersExcludingPath,
  isDirectChild,
} from "@/features/contentList/components/folderTree/folderTreeUtils";
import {
  FolderPickerConfirmFromLabel,
  FolderPickerConfirmToLabel,
  FolderPickerContentLabel,
  FolderPickerEmptyFolderLabel,
  FolderPickerFoldersTitle,
  FolderPickerLocationLabel,
  FolderPickerMoveHeaderLabel,
  FolderPickerMoveSheetTitle,
  folderBreadcrumbRootLabel,
  folderPickerHideContentPanelLabel,
  folderPickerMoveIntoActionVerb,
  folderPickerNoFolderLabel,
  folderPickerNoteAccessibilityLabel,
  folderPickerNoteKindLabel,
  folderPickerNoteUntitledLabel,
  folderPickerSelectActionVerb,
  folderPickerSelectFolderLabel,
  folderPickerShowContentPanelLabel,
} from "./folderPickerLabels";

export type { FolderSelection };

export type FolderPickerBrowserProps = {
  folders: Folder[];
  selectedFolder: FolderSelection;
  onSelect: (folder: FolderSelection) => void;
  /** Hide this path and its descendants (e.g. folder being moved). */
  excludePathPrefix?: string | null;
  /** Label for the root / clear option. */
  rootLabel?: string;
  /** Confirm-button label when browsing at root (defaults to rootLabel). */
  rootSelectionLabel?: string;
  /** When false, root selection is hidden (unused today; kept for flexibility). */
  allowRoot?: boolean;
  /** If true, dismiss the hosting bottom sheet after confirm. */
  dismissOnSelect?: boolean;
  /** Prefix for the confirm button, e.g. "Move into" → "Move into Work". */
  actionVerb?: ReactNode;
  /**
   * When set, confirm button reads `from "source" to "destination"`
   * instead of `{actionVerb} "destination"`.
   */
  fromLabel?: string | null;
  /** Max characters for folder names on the confirm button. */
  labelMaxChars?: number;
  /**
   * When true, mark `selectedFolder` (or root if null) in the tree with a
   * light map-pin as the item's current location.
   */
  showLocationPin?: boolean;
  /** When false, that destination cannot be chosen (still browsable). */
  isDestinationEnabled?: (folder: FolderSelection) => boolean;
};

const DEFAULT_LABEL_MAX_CHARS = 16;

function truncateFolderLabel(label: string, maxChars: number): string {
  const trimmed = label.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars)}…`;
}

export const FolderSelector = ({
  onSelect,
  selectedFolder,
  maxChars,
  allowRoot = true,
  error = false,
}: {
  onSelect: (folder: FolderSelection) => void;
  selectedFolder: FolderSelection;
  maxChars?: number;
  /** When false, root cannot be chosen as the destination. */
  allowRoot?: boolean;
  /** Highlights the trigger when folder selection is required. */
  error?: boolean;
}) => {
  const { folders } = useControllers();
  const { data: allFolders } = folders.useFetchAllFoldersQuery();
  const { colorScheme } = useColorScheme();

  const emptyLabel = allowRoot
    ? folderPickerNoFolderLabel()
    : folderPickerSelectFolderLabel();
  const label = selectedFolder?.label ?? emptyLabel;
  const displayName =
    maxChars && label.length > maxChars
      ? `${label.slice(0, maxChars)}…`
      : label;

  const errorBorder = hsl("foreground-errors", colorScheme);

  return (
    <BottomSheet>
      <BottomSheetOpenTrigger asChild className="self-start">
        <Button
          variant="ghost"
          size="xs"
          className="flex-row items-center gap-1.5 px-2 self-start rounded-full bg-card py-1.5"
          style={
            error
              ? {
                  borderWidth: 1.5,
                  borderColor: errorBorder,
                }
              : undefined
          }
        >
          <Icon
            name="folder"
            color={error ? "foreground-errors" : "foreground"}
            size={16}
          />
          <Typography
            variant="p"
            className={
              error ? "shrink text-foreground-errors" : "shrink text-foreground"
            }
            numberOfLines={1}
          >
            {displayName}
          </Typography>
        </Button>
      </BottomSheetOpenTrigger>
      <BottomSheetContent
        style={{ zIndex: 100 }}
        snapPoints={["100%"]}
        enableDynamicSizing={false}
        enablePanDownToClose
        enableContentPanningGesture={false}
      >
        <BottomSheetView className="flex-1 h-full gap-4 pt-4 px-4 pb-6 bg-background">
          <BottomSheetHeader className="bg-background">
            <Typography className="text-foreground text-xl font-bold pb-1">
              <FolderPickerFoldersTitle />
            </Typography>
          </BottomSheetHeader>
          <FolderPickerBrowser
            folders={allFolders ?? []}
            selectedFolder={selectedFolder}
            onSelect={onSelect}
            allowRoot={allowRoot}
            rootLabel={emptyLabel}
            actionVerb={folderPickerSelectActionVerb()}
          />
        </BottomSheetView>
      </BottomSheetContent>
    </BottomSheet>
  );
};

type FolderPickerSheetProps = {
  title?: ReactNode;
  /** Structured move header: small "Move" + icon + quoted name. */
  moveTarget?: {
    name: string;
    kind: "file" | "folder";
  };
  selectedFolder: FolderSelection;
  excludePathPrefix?: string | null;
  rootLabel?: string;
  rootSelectionLabel?: string;
  /** When false, root cannot be chosen as the destination. */
  allowRoot?: boolean;
  onSelect: (folder: FolderSelection) => void;
  sheet: ReturnType<typeof useBottomSheet>;
  active: boolean;
  onDismiss?: () => void;
  isDestinationEnabled?: (folder: FolderSelection) => boolean;
  actionVerb?: ReactNode;
  fromLabel?: string | null;
  labelMaxChars?: number;
  showLocationPin?: boolean;
};

/** Imperative bottom sheet hosting the folder browser (for Move actions). */
export const FolderPickerSheet = ({
  title,
  moveTarget,
  selectedFolder,
  excludePathPrefix,
  rootLabel,
  rootSelectionLabel,
  allowRoot = true,
  onSelect,
  sheet,
  active,
  onDismiss,
  isDestinationEnabled,
  actionVerb,
  fromLabel,
  labelMaxChars,
  showLocationPin = false,
}: FolderPickerSheetProps) => {
  const resolvedRootLabel = rootLabel ?? folderPickerNoFolderLabel();
  const resolvedActionVerb = actionVerb ?? folderPickerMoveIntoActionVerb();
  const resolvedTitle = title ?? <FolderPickerMoveSheetTitle />;
  const { folders } = useControllers();
  const { data: allFolders } = folders.useFetchAllFoldersQuery({
    enabled: active,
  });

  return (
    <BottomSheet>
      <BottomSheetContent
        ref={sheet.ref}
        style={{ zIndex: 100 }}
        snapPoints={["100%"]}
        enableDynamicSizing={false}
        enablePanDownToClose
        enableContentPanningGesture={false}
        onDismiss={onDismiss}
      >
        {active ? (
          <BottomSheetView className="flex-1 h-full gap-4 pt-4 px-4 pb-6 bg-background">
            <BottomSheetHeader className="bg-background" onDismiss={onDismiss}>
              {moveTarget ? (
                <View className="min-w-0 flex-1 flex-row items-center gap-3 pb-1 pr-2">
                  <Typography
                    variant="h4"
                    // className="shrink-0 text-muted-foreground"
                  >
                    <FolderPickerMoveHeaderLabel />
                  </Typography>
                  <View className="flex-row items-center gap-1">
                    <Icon
                      name={
                        moveTarget.kind === "folder"
                          ? "folder"
                          : "notebook-text"
                      }
                      color="foreground"
                      size={16}
                    />
                    <Typography
                      variant="h3"
                      className="min-w-0 flex-1"
                      numberOfLines={1}
                    >
                      {moveTarget.name}
                    </Typography>
                  </View>
                </View>
              ) : (
                <Typography variant="h3" numberOfLines={1}>
                  {resolvedTitle}
                </Typography>
              )}
            </BottomSheetHeader>
            <FolderPickerBrowser
              folders={allFolders ?? []}
              selectedFolder={selectedFolder}
              excludePathPrefix={excludePathPrefix}
              rootLabel={resolvedRootLabel}
              rootSelectionLabel={rootSelectionLabel}
              allowRoot={allowRoot}
              onSelect={onSelect}
              dismissOnSelect
              actionVerb={resolvedActionVerb}
              fromLabel={fromLabel}
              labelMaxChars={labelMaxChars}
              showLocationPin={showLocationPin}
              isDestinationEnabled={isDestinationEnabled}
            />
          </BottomSheetView>
        ) : null}
      </BottomSheetContent>
    </BottomSheet>
  );
};

export function FolderPickerBrowser({
  folders,
  selectedFolder,
  onSelect,
  excludePathPrefix = null,
  rootLabel,
  rootSelectionLabel,
  allowRoot = true,
  dismissOnSelect = true,
  actionVerb,
  fromLabel = null,
  labelMaxChars = DEFAULT_LABEL_MAX_CHARS,
  showLocationPin = false,
  isDestinationEnabled,
}: FolderPickerBrowserProps) {
  const resolvedRootLabel = rootLabel ?? folderPickerNoFolderLabel();
  const resolvedActionVerb = actionVerb ?? folderPickerMoveIntoActionVerb();
  const resolvedRootSelectionLabel = rootSelectionLabel ?? resolvedRootLabel;
  const noteKindLabel = folderPickerNoteKindLabel();
  const { dismiss } = useBottomSheetModal();
  const { colorScheme } = useColorScheme();
  const { folders: foldersApi, notesAndThoughts } = useControllers();
  const { mutateAsync: insertFolder } = foldersApi.useInsertFolderMutation();
  const { data: allNotes = [] } = notesAndThoughts.useFetchAllNotesQuery();
  const { openFolderFormSheet, closeFolderFormSheet } = useFolderFormSheet();

  const foldersById = useMemo(
    () => new Map(folders.map((folder) => [folder.id, folder])),
    [folders]
  );

  const visibleFolders = useMemo(
    () => filterFoldersExcludingPath(folders, excludePathPrefix),
    [excludePathPrefix, folders]
  );

  // Start browsing at the selected folder (or root), unless excluded.
  const [browseFolderId, setBrowseFolderId] = useState<string | null>(() => {
    if (!selectedFolder) return null;
    if (
      excludePathPrefix &&
      isFolderPathUnder(excludePathPrefix, selectedFolder.path)
    ) {
      return null;
    }
    return selectedFolder.id;
  });

  const browseFolder = browseFolderId
    ? (foldersById.get(browseFolderId) ?? null)
    : null;

  // Keep browse id in sync if the selected folder changes externally.
  useEffect(() => {
    if (!selectedFolder) return;
    if (
      excludePathPrefix &&
      isFolderPathUnder(excludePathPrefix, selectedFolder.path)
    ) {
      return;
    }
    setBrowseFolderId(selectedFolder.id);
  }, [excludePathPrefix, selectedFolder]);

  const childFolders = useMemo(() => {
    const parentPath = browseFolder?.path ?? null;
    return visibleFolders
      .filter((folder) => isDirectChild(parentPath, folder))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [browseFolder?.path, visibleFolders]);

  const childFiles = useMemo(() => {
    return (allNotes ?? [])
      .filter((note) => (note.folder_id ?? null) === browseFolderId)
      .map((note) => ({
        id: note.id,
        title:
          (note.title as string)?.trim() || folderPickerNoteUntitledLabel(),
      }))
      .sort((a, b) => a.title.localeCompare(b.title));
  }, [allNotes, browseFolderId]);

  const contentIsEmpty = childFolders.length === 0 && childFiles.length === 0;

  const breadcrumbItems = useMemo(() => {
    const root = { id: FOLDER_TREE_ROOT_ID, name: folderBreadcrumbRootLabel() };
    if (!browseFolder) return [root];
    const ids = getFolderIdsFromPath(browseFolder.path).filter((id) => {
      const folder = foldersById.get(id);
      if (!folder || !excludePathPrefix) return true;
      return !isFolderPathUnder(excludePathPrefix, folder.path);
    });
    const areaId = ids[0];
    const area = areaId ? foldersById.get(areaId) : undefined;
    const tint = area ? areaTintBackground(area.color) : undefined;
    return [
      root,
      ...ids.map((id) => {
        const folder = foldersById.get(id);
        return {
          id,
          name: folder?.label ?? id,
          tint,
        };
      }),
    ];
  }, [browseFolder, excludePathPrefix, foldersById]);

  const canSelect = (folder: FolderSelection) =>
    isDestinationEnabled ? isDestinationEnabled(folder) : true;

  const canSelectCurrent = allowRoot || browseFolder != null;
  const destinationEnabled = canSelectCurrent && canSelect(browseFolder);

  const destinationLabel = browseFolder?.label ?? resolvedRootSelectionLabel;
  const truncatedDestination = truncateFolderLabel(
    destinationLabel,
    labelMaxChars
  );
  const truncatedFrom = fromLabel
    ? truncateFolderLabel(fromLabel, labelMaxChars)
    : null;

  const handleConfirm = () => {
    if (!destinationEnabled) return;
    onSelect(browseFolder);
    if (dismissOnSelect) dismiss();
  };

  const paneBorder = hsl("border", colorScheme);
  const currentBg = hsl("card", colorScheme);
  const [showContentPanel, setShowContentPanel] = useState(true);

  const canCreateHere = useCanCreateChildFolder(browseFolder?.path ?? null);

  const handleCreateFolder = useCallback(() => {
    const parentPath = browseFolder?.path ?? null;
    if (!canCreateChildFolderNow(parentPath)) {
      Alert.alert(
        folderFormMaximumDepthAlertTitle(),
        folderNestingLimitErrorMessage()
      );
      return;
    }
    openFolderFormSheet({
      mode: "create",
      kind: browseFolder ? "folder" : "area",
      parentFolder: browseFolder,
      onSave: async (label, selectedParent, color, icon) => {
        const parent = selectedParent ?? null;
        const id = generateID();
        const path = parent
          ? buildChildFolderPath(parent.path, id)
          : buildRootFolderPath(id);
        await insertFolder({
          data: {
            id,
            path,
            label,
            color: parent ? null : (color ?? null),
            icon: parent ? null : (icon ?? null),
          },
        });
        setBrowseFolderId(id);
        closeFolderFormSheet();
      },
    });
  }, [browseFolder, closeFolderFormSheet, insertFolder, openFolderFormSheet]);

  return (
    <View className="flex-1 gap-3">
      <View className="w-full flex-row items-center gap-2 shrink-0">
        <View
          className="h-10 min-w-0 flex-1 flex-row items-center overflow-hidden rounded-full"
          style={{ backgroundColor: currentBg }}
        >
          <Breadcrumbs
            items={breadcrumbItems}
            onNavigate={(id) =>
              setBrowseFolderId(id === FOLDER_TREE_ROOT_ID ? null : id)
            }
          />
        </View>
        {canCreateHere ? (
          <NewFolderButton
            onPress={handleCreateFolder}
            isArea={!browseFolder}
          />
        ) : null}
      </View>

      <View className="flex-1 min-h-[280px] overflow-hidden rounded-3xl bg-card">
        <View className="flex-row items-center px-3 py-2 border-b border-border">
          <Typography variant="h5" className="flex-1 opacity-60">
            <FolderPickerLocationLabel />
          </Typography>
          <Button
            variant="ghost"
            size="xs"
            onPress={() => setShowContentPanel((prev) => !prev)}
            className="flex-row items-center gap-1.5"
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={
              showContentPanel
                ? folderPickerHideContentPanelLabel()
                : folderPickerShowContentPanelLabel()
            }
          >
            {showContentPanel ? (
              <Typography variant="h5" className="opacity-60">
                <FolderPickerContentLabel />
              </Typography>
            ) : null}
            <Icon
              name={showContentPanel ? "panel-right-close" : "panel-right-open"}
              color="foreground"
              size={16}
            />
          </Button>
        </View>

        <View className="flex-1 flex-row">
          <View className="flex-1">
            <FolderTree
              folders={folders}
              selectedFolderId={browseFolderId}
              onSelect={setBrowseFolderId}
              excludePathPrefix={excludePathPrefix}
              rootLabel={folderBreadcrumbRootLabel()}
              className="flex-1"
              showLocationPin={showLocationPin}
              locationPinFolderId={selectedFolder?.id ?? null}
            />
          </View>

          {showContentPanel ? (
            <>
              <View
                className="self-stretch"
                style={{ width: 1, backgroundColor: paneBorder }}
              />

              <View className="flex-1">
                <ScrollView
                  nestedScrollEnabled
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={{
                    paddingVertical: 4,
                    paddingHorizontal: 4,
                  }}
                >
                  {contentIsEmpty ? (
                    <Typography
                      variant="p"
                      className="px-2 py-6 text-muted-foreground text-center"
                    >
                      <FolderPickerEmptyFolderLabel />
                    </Typography>
                  ) : (
                    <>
                      {childFolders.map((folder) => (
                        <Pressable
                          key={folder.id}
                          className="flex-row items-center gap-1.5 rounded-lg border border-transparent px-2 py-2"
                          onPress={() => setBrowseFolderId(folder.id)}
                        >
                          <Icon
                            name="folder"
                            color="muted-foreground"
                            size={14}
                          />
                          <Typography className="flex-1" numberOfLines={1}>
                            {folder.label}
                          </Typography>
                          <Icon
                            name="chevron-right"
                            color="muted-foreground"
                            size={14}
                          />
                        </Pressable>
                      ))}
                      {childFiles.map((file) => (
                        <View
                          key={file.id}
                          className="flex-row items-center gap-1.5 rounded-lg px-2 py-2 opacity-50"
                          accessible
                          accessibilityRole="text"
                          accessibilityState={{ disabled: true }}
                          accessibilityLabel={folderPickerNoteAccessibilityLabel(
                            file.title,
                            noteKindLabel
                          )}
                        >
                          <Icon
                            name="notebook-text"
                            color="muted-foreground"
                            size={14}
                          />
                          <Typography
                            className="flex-1 text-muted-foreground"
                            numberOfLines={1}
                          >
                            {file.title}
                          </Typography>
                        </View>
                      ))}
                    </>
                  )}
                </ScrollView>
              </View>
            </>
          ) : null}
        </View>
      </View>

      <Button
        size="lg"
        cornerRadius="full"
        className="w-full"
        disabled={!destinationEnabled}
        onPress={handleConfirm}
        style={{
          backgroundColor: hsl("popover", colorScheme),
          borderColor: paneBorder,
        }}
      >
        <View className="flex-row items-center gap-1.5">
          {truncatedFrom ? (
            <>
              <Typography
                variant="h4"
                style={{ opacity: 0.6 }}
                numberOfLines={1}
              >
                <FolderPickerConfirmFromLabel />
              </Typography>
              <Typography
                variant="h4"
                className="font-semibold"
                numberOfLines={1}
              >
                "{truncatedFrom}"
              </Typography>
              <Typography
                variant="h4"
                style={{ opacity: 0.6 }}
                numberOfLines={1}
              >
                <FolderPickerConfirmToLabel />
              </Typography>
              <Typography
                variant="h4"
                className="font-semibold"
                numberOfLines={1}
              >
                "{truncatedDestination}"
              </Typography>
            </>
          ) : (
            <>
              <Typography
                variant="h4"
                style={{ opacity: 0.6 }}
                numberOfLines={1}
              >
                {resolvedActionVerb}
              </Typography>
              <Typography
                variant="h4"
                className="font-semibold"
                numberOfLines={1}
              >
                "{truncatedDestination}"
              </Typography>
            </>
          )}
        </View>
      </Button>
    </View>
  );
}
