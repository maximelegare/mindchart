import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Dimensions,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  View,
} from "react-native";
import Animated, {
  Easing,
  Extrapolation,
  interpolate,
  interpolateColor,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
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
} from "@/features/notes/noteCreation/features/floatingButton/components/fabSpeedDial";
import { useNoteCreationStore } from "@/features/notes/noteCreation/context/noteCreationContext";
import { useCreateBlankNote } from "@/features/notes/noteCreation/hooks/useCreateBlankNote";
import { useFolderActions } from "@/features/contentList/features/folderContents/hooks/useFolderActions";
import { useOptionsBar } from "@/features/contentList/components/optionsBar/context/optionBarContext";
import { useControllers } from "@/api/controllers/useControllers";
import {
  FolderActionsNewFolderLabel,
  FolderActionsNewNoteLabel,
} from "@/features/contentList/features/folderContents/components/folderActionsLabels";
import {
  FloatingMenuAiGeneratedLabel,
  floatingMenuAiGeneratedAccessibilityLabel,
  floatingMenuCloseAccessibilityLabel,
  floatingMenuCreateAccessibilityLabel,
  floatingMenuDismissAccessibilityLabel,
  floatingMenuNewFolderAccessibilityLabel,
  floatingMenuNewNoteAccessibilityLabel,
} from "@/features/notes/noteCreation/features/floatingButton/components/floatingButtonLabels";
import { AskAiPanel } from "@/features/askAi/components/askAiPanel";
import {
  ASK_AI_MINI_HEIGHT,
  ASK_AI_MINI_WIDTH,
  AskAiMiniRecorder,
} from "@/features/askAi/components/askAiMiniRecorder";
import { useAskAiRecording } from "@/features/askAi/context/askAiRecordingContext";

const BUTTON_SIZE = 72;
const BORDER_RADIUS = BUTTON_SIZE / 2;
const FAB_BOTTOM_GAP = 16;
const FAB_HORIZONTAL_GUTTER = 8;
const SPEED_DIAL_ACTION_COUNT = 3;
const SPEED_DIAL_HEIGHT = getFabSpeedDialHeight(SPEED_DIAL_ACTION_COUNT);
/** Wide enough for action labels to the left of the FAB. */
const SPEED_DIAL_WIDTH = 220;

const ANIMATION_MS = 380;
const CHROME_FADE_MS = 180;
const ICON_FADE_MS = 220;
const CONTENT_FADE_MS = 320;

const timingConfig = {
  duration: ANIMATION_MS,
  easing: Easing.out(Easing.cubic),
};

const hslToRgb = (value: string) => {
  const match = value.match(
    /hsl\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%\s*\)/
  );
  if (!match) return value;
  const h = Number(match[1]) / 360;
  const s = Number(match[2]) / 100;
  const l = Number(match[3]) / 100;
  const hueToRgb = (p: number, q: number, t: number) => {
    let next = t;
    if (next < 0) next += 1;
    if (next > 1) next -= 1;
    if (next < 1 / 6) return p + (q - p) * 6 * next;
    if (next < 1 / 2) return q;
    if (next < 2 / 3) return p + (q - p) * (2 / 3 - next) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  const r = Math.round(hueToRgb(p, q, h + 1 / 3) * 255);
  const g = Math.round(hueToRgb(p, q, h) * 255);
  const b = Math.round(hueToRgb(p, q, h - 1 / 3) * 255);
  return `rgb(${r},${g},${b})`;
};

type FloatingModalProps = {
  bottomOffset?: number;
  topOffset?: number;
};

export const FloatingModal = ({
  bottomOffset: bottomOffsetProp,
  topOffset: _topOffset,
}: FloatingModalProps) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mountHeader, setMountHeader] = useState(false);
  const [mountTabContent, setMountTabContent] = useState(false);
  const progress = useSharedValue(0);
  const iconOpacity = useSharedValue(1);
  const chromeOpacity = useSharedValue(1);
  const menuIconProgress = useSharedValue(0);
  const contentOpacity = useSharedValue(0);
  const { width: screenWidth, height: windowHeight } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const { TAB_BAR_HEIGHT } = LAYOUT_SIZES;
  const chromeHidden = useTabChromeStore((state) => state.hidden);
  const { recorderActive, queueSend } = useAskAiRecording();
  const fabCloseNonce = useNoteCreationStore((state) => state.fabCloseNonce);
  const layoutHeightSV = useSharedValue(
    Dimensions.get("window").height || windowHeight
  );
  const screenWidthSV = useSharedValue(screenWidth);
  const lastFabCloseNonceRef = useRef(fabCloseNonce);

  useEffect(() => {
    if (windowHeight > 0) layoutHeightSV.value = windowHeight;
  }, [layoutHeightSV, windowHeight]);

  useEffect(() => {
    if (screenWidth > 0) screenWidthSV.value = screenWidth;
  }, [screenWidth, screenWidthSV]);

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
  const fabBottomOffset =
    chromeHidden && recorderActive
      ? insets.bottom + FAB_BOTTOM_GAP
      : (bottomOffsetProp ?? tabBarTop + FAB_BOTTOM_GAP);
  const showMini = recorderActive && !sheetOpen;
  const chromeInteractive = !chromeHidden || recorderActive || sheetOpen;

  const popoverColor = hsl("popover", colorScheme);
  const pageColor =
    colorScheme === "dark"
      ? hsl("background", colorScheme)
      : hsl("background", colorScheme, 42);
  const popoverRgb = hslToRgb(popoverColor);
  const pageRgb = hslToRgb(pageColor);

  const animateIconIn = useCallback(() => {
    iconOpacity.value = 0;
    iconOpacity.value = withTiming(1, { duration: ICON_FADE_MS });
  }, [iconOpacity]);

  const onCollapseComplete = useCallback(() => {
    // Ensure shared values are fully reset before swapping back to the FAB.
    progress.value = 0;
    contentOpacity.value = 0;
    setMountHeader(false);
    setMountTabContent(false);
    setSheetOpen(false);
    animateIconIn();
  }, [animateIconIn, contentOpacity, progress]);

  const fadeContentIn = useCallback(() => {
    contentOpacity.value = withTiming(1, {
      duration: CONTENT_FADE_MS,
      easing: Easing.out(Easing.cubic),
    });
  }, [contentOpacity]);

  const expandSheet = useCallback(() => {
    setMenuOpen(false);
    menuIconProgress.value = withTiming(0, { duration: 160 });
    iconOpacity.value = 0;
    contentOpacity.value = 0;
    setSheetOpen(true);
    setMountHeader(true);
    setMountTabContent(true);
    progress.value = 0;
    progress.value = withTiming(1, timingConfig, (finished) => {
      if (finished) runOnJS(fadeContentIn)();
    });
  }, [contentOpacity, fadeContentIn, iconOpacity, menuIconProgress, progress]);

  const collapseSheet = useCallback(() => {
    contentOpacity.value = 0;
    setMountHeader(false);
    setMountTabContent(false);
    progress.value = withTiming(0, timingConfig, (finished) => {
      if (finished) {
        runOnJS(onCollapseComplete)();
      }
    });
  }, [contentOpacity, onCollapseComplete, progress]);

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

  const handleGenerateWithAi = useCallback(() => {
    expandSheet();
  }, [expandSheet]);

  // Top → bottom (closest to FAB last): note, folder, AI.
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
        label: <FolderActionsNewFolderLabel />,
        accessibilityLabel: floatingMenuNewFolderAccessibilityLabel(),
        icon: "folder",
        createAction: "folders",
        onPress: handleCreateFolder,
      },
      {
        key: "ai",
        label: <FloatingMenuAiGeneratedLabel />,
        accessibilityLabel: floatingMenuAiGeneratedAccessibilityLabel(),
        icon: "sparkles",
        createAction: "aiGenerated",
        onPress: handleGenerateWithAi,
      },
    ],
    [handleCreateFolder, handleCreateNote, handleGenerateWithAi]
  );

  useEffect(() => {
    if (fabCloseNonce === lastFabCloseNonceRef.current) return;
    lastFabCloseNonceRef.current = fabCloseNonce;
    if (sheetOpen) {
      collapseSheet();
    }
  }, [collapseSheet, fabCloseNonce, sheetOpen]);

  useEffect(() => {
    if (chromeHidden) {
      setMenuOpen(false);
      setSheetOpen(false);
      setMountHeader(false);
      setMountTabContent(false);
      progress.value = 0;
      contentOpacity.value = 0;
      menuIconProgress.value = 0;
      iconOpacity.value = 1;
    }
  }, [chromeHidden, contentOpacity, iconOpacity, menuIconProgress, progress]);

  useEffect(() => {
    const visible = !chromeHidden || recorderActive || sheetOpen;
    chromeOpacity.value = withTiming(visible ? 1 : 0, {
      duration: CHROME_FADE_MS,
    });
  }, [chromeHidden, chromeOpacity, recorderActive, sheetOpen]);

  const anchorStyle = useAnimatedStyle(() => {
    // Always position with `bottom` (never `top`) so collapsing cannot leave a
    // stale top offset that hides the FAB after the sheet closes.
    return {
      right: interpolate(
        progress.value,
        [0, 1],
        [FAB_HORIZONTAL_GUTTER, 0],
        Extrapolation.CLAMP
      ),
      bottom: interpolate(
        progress.value,
        [0, 1],
        [fabBottomOffset, 0],
        Extrapolation.CLAMP
      ),
    };
  });

  const shellStyle = useAnimatedStyle(() => ({
    width: interpolate(
      progress.value,
      [0, 1],
      [BUTTON_SIZE, screenWidthSV.value],
      Extrapolation.CLAMP
    ),
    height: interpolate(
      progress.value,
      [0, 1],
      [BUTTON_SIZE, layoutHeightSV.value],
      Extrapolation.CLAMP
    ),
    borderWidth: 0,
    borderTopLeftRadius: interpolate(
      progress.value,
      [0, 0.15, 1],
      [BORDER_RADIUS, BORDER_RADIUS, 0],
      Extrapolation.CLAMP
    ),
    borderTopRightRadius: interpolate(
      progress.value,
      [0, 0.15, 1],
      [BORDER_RADIUS, BORDER_RADIUS, 0],
      Extrapolation.CLAMP
    ),
    borderBottomLeftRadius: interpolate(
      progress.value,
      [0, 0.15, 1],
      [BORDER_RADIUS, BORDER_RADIUS, 0],
      Extrapolation.CLAMP
    ),
    borderBottomRightRadius: interpolate(
      progress.value,
      [0, 0.15, 1],
      [BORDER_RADIUS, BORDER_RADIUS, 0],
      Extrapolation.CLAMP
    ),
    backgroundColor: interpolateColor(
      progress.value,
      [0, 0.28],
      [popoverRgb, pageRgb]
    ),
  }));

  const iconStyle = useAnimatedStyle(() => ({
    opacity: iconOpacity.value,
  }));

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
    opacity: Math.max(
      menuIconProgress.value * 0.35,
      interpolate(progress.value, [0, 0.35], [0, 0.62], Extrapolation.CLAMP)
    ),
  }));

  const panelFadeStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
  }));

  return (
    <Animated.View
      style={[StyleSheet.absoluteFillObject, chromeStyle]}
      pointerEvents={chromeInteractive ? "box-none" : "none"}
    >
      {menuOpen || sheetOpen ? (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={sheetOpen ? collapseSheet : closeMenu}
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

      <Animated.View
        // Remount on mode change so a previous `top` position cannot stick
        // around after collapsing the sheet (which hid the FAB).
        key={sheetOpen ? "sheet" : showMini ? "mini" : "fab"}
        pointerEvents="box-none"
        style={[
          styles.anchor,
          anchorStyle,
          !sheetOpen
            ? showMini
              ? {
                  width: ASK_AI_MINI_WIDTH,
                  height: ASK_AI_MINI_HEIGHT,
                }
              : {
                  width: SPEED_DIAL_WIDTH,
                  height: BUTTON_SIZE + SPEED_DIAL_HEIGHT,
                }
            : null,
        ]}
      >
        {showMini ? (
          <AskAiMiniRecorder
            onExpand={expandSheet}
            onSend={() => {
              queueSend();
              expandSheet();
            }}
          />
        ) : !sheetOpen ? (
          <View style={styles.fabStack} pointerEvents="box-none">
            <FabSpeedDial open={menuOpen} actions={speedDialActions} />
            <Pressable
              onPress={toggleMenu}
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
              <Animated.View style={[styles.iconLayer, iconStyle]}>
                <Animated.View style={[styles.iconAbsolute, plusIconStyle]}>
                  <Icon name="plus" size={32} color="popover-foreground" />
                </Animated.View>
                <Animated.View style={[styles.iconAbsolute, closeIconStyle]}>
                  <Icon name="plus" size={32} color="popover-foreground" />
                </Animated.View>
              </Animated.View>
            </Pressable>
          </View>
        ) : null}

        {sheetOpen && (
          <Animated.View style={[styles.shell, shellStyle]}>
            {mountHeader && (
              <Animated.View
                className="flex-1 min-h-0"
                pointerEvents="box-none"
                style={[styles.expandedContent, panelFadeStyle]}
              >
                {mountTabContent ? (
                  <AskAiPanel onClose={collapseSheet} />
                ) : null}
              </Animated.View>
            )}
          </Animated.View>
        )}
      </Animated.View>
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
  shell: {
    overflow: "hidden",
  },
  expandedContent: {
    ...StyleSheet.absoluteFillObject,
  },
});
