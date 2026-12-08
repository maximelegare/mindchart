import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Button } from "@/components/ui/button";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { usePathname, useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icons/icon";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useTabChromeStore } from "@/components/layout/tabs/tabChromeStore";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  FabSpeedDial,
  getFabSpeedDialHeight,
  type FabSpeedDialAction,
} from "@/components/layout/floatingButton/components/fabSpeedDial";
import { useNoteCreationStore } from "@/features/notes/noteCreation/context/noteCreationContext";
import { useCreateBlankNote } from "@/features/notes/noteCreation/hooks/useCreateBlankNote";
import { useFolderActions } from "@/features/contentList/features/folderContents/hooks/useFolderActions";
import { useOptionsBar } from "@/features/contentList/components/optionsBar/context/optionBarContext";
import { useControllers } from "@/api/controllers/useControllers";
import {
  FolderActionsNewAreaLabel,
  FolderActionsNewFolderLabel,
  FolderActionsNewNoteLabel,
} from "@/features/contentList/features/folderContents/components/folderActionsLabels";
import {
  FloatingMenuAiGeneratedLabel,
  floatingMenuAiGeneratedAccessibilityLabel,
  floatingMenuCloseAccessibilityLabel,
  floatingMenuCreateAccessibilityLabel,
  floatingMenuDismissAccessibilityLabel,
  floatingMenuNewAreaAccessibilityLabel,
  floatingMenuNewFolderAccessibilityLabel,
  floatingMenuNewNoteAccessibilityLabel,
} from "@/components/layout/floatingButton/components/floatingButtonLabels";
import { AskAiMiniRecorder } from "@/features/askAi/components/askAiMiniRecorder";
import { useAskAiRecording } from "@/features/askAi/context/askAiRecordingContext";

const BUTTON_SIZE = 72;
const BORDER_RADIUS = BUTTON_SIZE / 2;
const FAB_BOTTOM_GAP = 16;
const FAB_HORIZONTAL_GUTTER = 8;
const SPEED_DIAL_ACTION_COUNT = 3;
const SPEED_DIAL_HEIGHT = getFabSpeedDialHeight(SPEED_DIAL_ACTION_COUNT);
/** Wide enough for action labels to the left of the FAB. */
const SPEED_DIAL_WIDTH = 220;
const CHROME_FADE_MS = 180;

type FloatingModalProps = {
  bottomOffset?: number;
};

export const FloatingModal = ({
  bottomOffset: bottomOffsetProp,
}: FloatingModalProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const chromeOpacity = useSharedValue(1);
  const menuIconProgress = useSharedValue(0);
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const { TAB_BAR_HEIGHT } = LAYOUT_SIZES;
  const chromeHidden = useTabChromeStore((state) => state.hidden);
  const { recorderActive } = useAskAiRecording();
  const fabCloseNonce = useNoteCreationStore((state) => state.fabCloseNonce);
  const lastFabCloseNonceRef = useRef(fabCloseNonce);
  const router = useRouter();
  const pathname = usePathname();
  const onAskAiTab = pathname === "/ask-ai" || pathname.startsWith("/ask-ai/");
  const onAskAiComposer = pathname === "/ask-ai" || pathname === "/ask-ai/";

  const { createBlankNote } = useCreateBlankNote();
  const { openCreateFolderModal } = useFolderActions();
  const currentFolderId = useOptionsBar((s) => s.currentFolderId);
  const { folders } = useControllers();
  const { data: allFolders } = folders.useFetchAllFoldersQuery();

  const currentFolder = useMemo(
    () => allFolders?.find((folder) => folder.id === currentFolderId) ?? null,
    [allFolders, currentFolderId]
  );

  const tabBarTop = insets.bottom + TAB_BAR_HEIGHT;
  const fabBottomOffset = bottomOffsetProp ?? tabBarTop + FAB_BOTTOM_GAP;
  const showMini = recorderActive && !onAskAiComposer;
  const showFab = !onAskAiTab && !showMini;
  const chromeInteractive = showMini || (showFab && !chromeHidden);

  const popoverColor = hsl("popover", colorScheme);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    menuIconProgress.value = withTiming(0, { duration: 160 });
  }, [menuIconProgress]);

  const toggleMenu = useCallback(() => {
    setMenuOpen((prev) => {
      const next = !prev;
      menuIconProgress.value = withTiming(next ? 1 : 0, { duration: 180 });
      return next;
    });
  }, [menuIconProgress]);

  const openAskAiTab = useCallback(() => {
    closeMenu();
    if (!onAskAiTab) {
      router.navigate("/ask-ai");
    }
  }, [closeMenu, onAskAiTab, router]);

  const handleCreateFolder = useCallback(() => {
    closeMenu();
    openCreateFolderModal(
      currentFolder
        ? { kind: "folder", folder: currentFolder }
        : { kind: "root" }
    );
  }, [closeMenu, currentFolder, openCreateFolderModal]);

  const handleCreateNote = useCallback(async () => {
    closeMenu();
    await createBlankNote();
  }, [closeMenu, createBlankNote]);

  const creatingArea = !currentFolder;

  const speedDialActions = useMemo<FabSpeedDialAction[]>(
    () => [
      {
        key: "note",
        label: <FolderActionsNewNoteLabel />,
        accessibilityLabel: floatingMenuNewNoteAccessibilityLabel(),
        icon: "notebook-text",
        createAction: "notes",
        onPress: () => {
          void handleCreateNote();
        },
      },
      {
        key: "folder",
        label: creatingArea ? (
          <FolderActionsNewAreaLabel />
        ) : (
          <FolderActionsNewFolderLabel />
        ),
        accessibilityLabel: creatingArea
          ? floatingMenuNewAreaAccessibilityLabel()
          : floatingMenuNewFolderAccessibilityLabel(),
        icon: creatingArea ? "area" : "folder",
        createAction: "folders",
        onPress: handleCreateFolder,
      },
      {
        key: "ai",
        label: <FloatingMenuAiGeneratedLabel />,
        accessibilityLabel: floatingMenuAiGeneratedAccessibilityLabel(),
        icon: "sparkles",
        createAction: "aiGenerated",
        onPress: openAskAiTab,
      },
    ],
    [creatingArea, handleCreateFolder, handleCreateNote, openAskAiTab]
  );

  useEffect(() => {
    if (fabCloseNonce === lastFabCloseNonceRef.current) return;
    lastFabCloseNonceRef.current = fabCloseNonce;
    closeMenu();
  }, [closeMenu, fabCloseNonce]);

  useEffect(() => {
    if (chromeHidden || onAskAiTab) {
      setMenuOpen(false);
      menuIconProgress.value = 0;
    }
  }, [chromeHidden, menuIconProgress, onAskAiTab]);

  useEffect(() => {
    const visible = showMini || (showFab && !chromeHidden);
    chromeOpacity.value = withTiming(visible ? 1 : 0, {
      duration: CHROME_FADE_MS,
    });
  }, [chromeHidden, chromeOpacity, showFab, showMini]);

  const plusIconStyle = useAnimatedStyle(() => ({
    opacity: interpolate(menuIconProgress.value, [0, 1], [1, 0]),
    transform: [
      {
        rotate: `${interpolate(menuIconProgress.value, [0, 1], [0, 45])}deg`,
      },
      {
        scale: interpolate(menuIconProgress.value, [0, 1], [1, 0.6]),
      },
    ],
  }));

  const closeIconStyle = useAnimatedStyle(() => ({
    opacity: menuIconProgress.value,
    transform: [
      {
        rotate: `${interpolate(menuIconProgress.value, [0, 1], [-45, 0])}deg`,
      },
      {
        scale: interpolate(menuIconProgress.value, [0, 1], [0.6, 1]),
      },
    ],
  }));

  const chromeStyle = useAnimatedStyle(() => ({
    opacity: chromeOpacity.value,
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: menuIconProgress.value * 0.35,
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFillObject, chromeStyle]}
      pointerEvents={chromeInteractive ? "box-none" : "none"}
    >
      {menuOpen ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={closeMenu}
          accessibilityRole="button"
          accessibilityLabel={floatingMenuDismissAccessibilityLabel()}
        >
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: "#000" },
              backdropStyle,
            ]}
          />
        </Pressable>
      ) : null}

      {showMini ? <AskAiMiniRecorder onExpand={openAskAiTab} /> : null}

      {showFab ? (
        <View
          pointerEvents="box-none"
          style={[
            styles.anchor,
            {
              right: FAB_HORIZONTAL_GUTTER,
              bottom: fabBottomOffset,
              width: SPEED_DIAL_WIDTH,
              height: BUTTON_SIZE + SPEED_DIAL_HEIGHT,
            },
          ]}
        >
          <View style={styles.fabStack} pointerEvents="box-none">
            <FabSpeedDial open={menuOpen} actions={speedDialActions} />
            <Button
              variant="ghost"
              size="icon"
              cornerRadius="full"
              onPress={toggleMenu}
              className="h-[72px] w-[72px] active:opacity-100"
              style={[
                styles.fab,
                {
                  backgroundColor: popoverColor,
                },
              ]}
              accessibilityRole="button"
              accessibilityLabel={
                menuOpen
                  ? floatingMenuCloseAccessibilityLabel()
                  : floatingMenuCreateAccessibilityLabel()
              }
            >
              <View pointerEvents="none" style={styles.iconLayer}>
                <Animated.View style={[styles.iconAbsolute, plusIconStyle]}>
                  <Icon name="plus" size={32} color="popover-foreground" />
                </Animated.View>
                <Animated.View style={[styles.iconAbsolute, closeIconStyle]}>
                  <Icon name="plus" size={32} color="popover-foreground" />
                </Animated.View>
              </View>
            </Button>
          </View>
        </View>
      ) : null}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  anchor: {
    position: "absolute",
    zIndex: 50,
    elevation: 50,
  },
  fabStack: {
    width: SPEED_DIAL_WIDTH,
    height: BUTTON_SIZE + SPEED_DIAL_HEIGHT,
    justifyContent: "flex-end",
    alignItems: "flex-end",
  },
  fab: {
    width: BUTTON_SIZE,
    height: BUTTON_SIZE,
    borderRadius: BORDER_RADIUS,
    overflow: "hidden",
    alignItems: "center",
    justifyContent: "center",
  },
  iconLayer: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  iconAbsolute: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
  },
});
