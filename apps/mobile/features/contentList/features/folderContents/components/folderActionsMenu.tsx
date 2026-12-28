import React, { useCallback, useEffect, useMemo } from "react";
import { Alert, Pressable, View } from "react-native";
import { isAreaFolderPath } from "@repo/sqlite";
import { Folder } from "@repo/zod-schemas";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { BreadcrumbChevronSegment } from "@/components/ui/breadcrumbs";
import { cn } from "@/lib/cn";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetView,
  useBottomSheet,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import {
  FolderPickerSheet,
  FolderSelection,
} from "@/features/notes/shared/ui/folderSelector";
import {
  folderBreadcrumbRootLabel,
  folderPickerMoveToRootLabel,
} from "@/features/notes/shared/ui/folderPickerLabels";
import {
  FolderActionsDeleteLabel,
  FolderActionsMoveLabel,
  FolderActionsNewAreaLabel,
  FolderActionsNewFolderLabel,
  FolderActionsNewNoteLabel,
  FolderActionsRenameLabel,
  folderActionsFolderFallbackLabel,
  folderMoveFailedAlertTitle,
} from "./folderActionsLabels";
import { useControllers } from "@/api/controllers/useControllers";
import { useFolderActions } from "../hooks/useFolderActions";
import {
  canMoveFolderToNow,
  useCanCreateChildFolder,
} from "../utils/folderDepthLimit";
import { useCreateBlankNote } from "@/features/notes/noteCreation/hooks/useCreateBlankNote";
import { resolveAreaIcon } from "@/features/contentList/data/areaIcons";

export type FolderActionsTarget =
  | { kind: "root" }
  | { kind: "folder"; folder: Folder };

type FolderActionsMenuProps = {
  target: FolderActionsTarget;
  onNavigate?: () => void;
  children: React.ReactNode;
  className?: string;
  /** Extra press area; avoid when a sibling control (e.g. collapse chevron) sits beside this. */
  hitSlop?: number;
};

export const FolderActionsMenu = ({
  target,
  onNavigate,
  children,
  className,
  hitSlop = 8,
}: FolderActionsMenuProps) => {
  const actionsSheet = useBottomSheet();
  const moveSheet = useBottomSheet();
  const [moveActive, setMoveActive] = React.useState(false);
  const [sheetsMounted, setSheetsMounted] = React.useState(false);
  const {
    openCreateFolderModal,
    openRenameFolderModal,
    openDeleteFolderModal,
    getFolderParent,
    moveFolderTo,
  } = useFolderActions();
  const { createBlankNote } = useCreateBlankNote();

  const isRoot = target.kind === "root";
  const isArea =
    target.kind === "folder" && isAreaFolderPath(target.folder.path);
  const movingFolder = target.kind === "folder" ? target.folder : null;
  const canCreateHere = useCanCreateChildFolder(
    target.kind === "root" ? null : target.folder.path
  );
  const { folders } = useControllers();
  const { data: allFolders = [] } = folders.useFetchAllFoldersQuery({
    enabled: sheetsMounted,
  });
  const allPaths = useMemo(
    () => allFolders.map((folder) => folder.path),
    [allFolders]
  );

  const title =
    target.kind === "root"
      ? folderBreadcrumbRootLabel()
      : target.folder.label || folderActionsFolderFallbackLabel();

  const closeActions = useCallback(() => {
    actionsSheet.close();
  }, [actionsSheet]);

  const openActions = useCallback(() => {
    if (!sheetsMounted) {
      setSheetsMounted(true);
      return;
    }
    actionsSheet.open();
  }, [actionsSheet, sheetsMounted]);

  useEffect(() => {
    // `actionsSheet` is a new object each render; `open` itself is stable.
    if (sheetsMounted) actionsSheet.open();
  }, [sheetsMounted]);

  const openMoveSheet = useCallback(() => {
    closeActions();
    setMoveActive(true);
    setTimeout(() => {
      moveSheet.open();
    }, 200);
  }, [closeActions, moveSheet]);

  const handleMoveSelect = useCallback(
    async (destination: FolderSelection) => {
      if (!movingFolder) return;
      try {
        await moveFolderTo(movingFolder, destination);
      } catch (error) {
        Alert.alert(folderMoveFailedAlertTitle(), String(error));
      } finally {
        setMoveActive(false);
      }
    },
    [moveFolderTo, movingFolder]
  );

  const isMoveDestinationEnabled = useCallback(
    (destination: FolderSelection) => {
      if (!movingFolder) return true;
      return canMoveFolderToNow(
        movingFolder.path,
        destination?.path ?? null,
        allPaths
      );
    },
    [allPaths, movingFolder]
  );

  const movingFolderParent = movingFolder
    ? getFolderParent(movingFolder)
    : null;
  const movingFolderTitle = (() => {
    if (!movingFolder) return folderActionsFolderFallbackLabel();
    const raw =
      movingFolder.label?.trim() || folderActionsFolderFallbackLabel();
    return raw.length > 28 ? `${raw.slice(0, 28)}…` : raw;
  })();

  return (
    <>
      <Pressable
        onPress={() => onNavigate?.()}
        onLongPress={openActions}
        delayLongPress={400}
        className={cn("shrink-0", className)}
        style={hitSlop ? { margin: -hitSlop, padding: hitSlop } : undefined}
      >
        {children}
      </Pressable>

      {sheetsMounted ? (
        <BottomSheet>
          <BottomSheetContent
            ref={actionsSheet.ref}
            style={{ zIndex: 200 }}
            enablePanDownToClose
            enableContentPanningGesture={false}
          >
            <BottomSheetView className="gap-3 pt-4 bg-background">
              <BottomSheetHeader
                className="bg-background"
                onDismiss={closeActions}
              >
                <View className="flex-row items-center gap-2">
                  <Icon
                    name={
                      isRoot
                        ? "house"
                        : isArea && target.kind === "folder"
                          ? resolveAreaIcon(target.folder.icon)
                          : "folder"
                    }
                    color="foreground"
                    size={18}
                  />
                  <Typography variant="h3" numberOfLines={1}>
                    {title}
                  </Typography>
                </View>
              </BottomSheetHeader>

              {canCreateHere ? (
                <Button
                  variant="outline"
                  size="default"
                  onPress={() => {
                    closeActions();
                    setTimeout(() => {
                      openCreateFolderModal(target);
                    }, 200);
                  }}
                >
                  <View className="flex-row items-center gap-2">
                    <Icon
                      name={isRoot ? "area" : "folder"}
                      color="foreground"
                      size={18}
                    />
                    <Typography variant="h3">
                      {isRoot ? (
                        <FolderActionsNewAreaLabel />
                      ) : (
                        <FolderActionsNewFolderLabel />
                      )}
                    </Typography>
                  </View>
                </Button>
              ) : null}

              <Button
                variant="outline"
                size="default"
                onPress={() => {
                  closeActions();
                  void createBlankNote(
                    target.kind === "root" ? null : target.folder.id
                  );
                }}
              >
                <View className="flex-row items-center gap-2">
                  <Icon name="notebook-text" color="foreground" size={18} />
                  <Typography variant="h3">
                    <FolderActionsNewNoteLabel />
                  </Typography>
                </View>
              </Button>

              {!isRoot && target.kind === "folder" ? (
                <>
                  <Button
                    variant="outline"
                    size="default"
                    onPress={() => {
                      closeActions();
                      setTimeout(() => {
                        openRenameFolderModal(target.folder);
                      }, 200);
                    }}
                  >
                    <View className="flex-row items-center gap-2">
                      <Icon name="pencil" color="foreground" size={18} />
                      <Typography variant="h3">
                        <FolderActionsRenameLabel />
                      </Typography>
                    </View>
                  </Button>
                  <Button
                    variant="outline"
                    size="default"
                    onPress={openMoveSheet}
                  >
                    <View className="flex-row items-center gap-2">
                      <Icon
                        name="arrow-right-left"
                        color="foreground"
                        size={18}
                      />
                      <Typography variant="h3">
                        <FolderActionsMoveLabel />
                      </Typography>
                    </View>
                  </Button>
                  <Button
                    variant="destructive"
                    size="default"
                    onPress={() => {
                      closeActions();
                      openDeleteFolderModal(target.folder);
                    }}
                  >
                    <View className="flex-row items-center gap-2">
                      <Icon
                        name="trash-2"
                        color="destructive-foreground"
                        size={18}
                      />
                      <Typography variant="h3">
                        <FolderActionsDeleteLabel />
                      </Typography>
                    </View>
                  </Button>
                </>
              ) : null}
            </BottomSheetView>
          </BottomSheetContent>
        </BottomSheet>
      ) : null}

      {sheetsMounted && movingFolder ? (
        <FolderPickerSheet
          moveTarget={{ name: movingFolderTitle, kind: "folder" }}
          sheet={moveSheet}
          active={moveActive}
          selectedFolder={movingFolderParent}
          excludePathPrefix={movingFolder.path}
          rootLabel={folderPickerMoveToRootLabel()}
          rootSelectionLabel={folderBreadcrumbRootLabel()}
          showLocationPin
          onSelect={handleMoveSelect}
          onDismiss={() => setMoveActive(false)}
          isDestinationEnabled={isMoveDestinationEnabled}
        />
      ) : null}
    </>
  );
};

type FolderBreadcrumbCrumbProps = {
  item: { id: string; name: string };
  isLast: boolean;
  folder: Folder | null;
  onNavigate: (id: string) => void;
  /** Area color wash for every crumb after the house. */
  tint?: string;
  index?: number;
};

export const FolderBreadcrumbCrumb = ({
  item,
  isLast,
  folder,
  onNavigate,
  tint,
  index = 0,
}: FolderBreadcrumbCrumbProps) => {
  const isRoot = item.id === "root" || item.id === "Root";
  const { colorScheme } = useColorScheme();
  const grey = hsl("input", colorScheme);
  const color = isRoot ? grey : (tint ?? grey);
  const target: FolderActionsTarget =
    isRoot || !folder
      ? ({ kind: "root" } as const)
      : ({ kind: "folder", folder } as const);

  return (
    <View
      className="flex-row items-center shrink-0"
      collapsable={false}
      style={{ opacity: isLast ? 1 : 0.5 }}
    >
      <FolderActionsMenu target={target} onNavigate={() => onNavigate(item.id)}>
        <View pointerEvents="box-only">
          <BreadcrumbChevronSegment
            color={color}
            nested={!isRoot}
            zIndex={30 - index}
          >
            {isRoot ? (
              <Icon name="house" color="text" size={16} />
            ) : (
              <Typography variant="h5" numberOfLines={1}>
                {item.name}
              </Typography>
            )}
          </BreadcrumbChevronSegment>
        </View>
      </FolderActionsMenu>
    </View>
  );
};
