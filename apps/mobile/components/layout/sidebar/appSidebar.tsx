import { useCallback, useMemo, type ReactNode } from "react";
import { Pressable, ScrollView, View } from "react-native";
import { usePathname, useRouter, type Href } from "expo-router";
import Constants from "expo-constants";
import { Sidebar } from "@/components/ui/sidebar/sidebar";
import { Typography } from "@/components/ui/typography";
import { WorkspaceAvatar } from "@/features/workspaces/features/manageWorkspaces/components/workspaceAvatar";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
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
  floatingMenuNewAreaAccessibilityLabel,
  floatingMenuNewFolderAccessibilityLabel,
  floatingMenuNewNoteAccessibilityLabel,
} from "@/components/layout/floatingButton/components/floatingButtonLabels";
import {
  getTabAccessibilityLabel,
  getTabLabel,
  tabNameFromPathname,
} from "../tabs/tabLabels";
import { tabIconMap } from "../tabs/icons.map";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";
import {
  SettingsFeedbackSectionTitle,
  settingsFeedbackGeneralLabel,
  settingsFeedbackMailSubjectFeedback,
} from "@/features/settings/features/feedback/labels/settingsFeedbackLabels";
import { openFeedbackMail } from "@/features/settings/features/feedback/services/openFeedbackMail";
import { AppSidebarItem } from "./appSidebarItem";
import {
  AppSidebarQuickActionsTitle,
  AppSidebarTabsTitle,
  appSidebarVersionLabel,
} from "./appSidebarLabels";
import { useAppSidebarStore } from "./appSidebarStore";
import type { IconName } from "@/components/ui/icons/icon-registry";

const TAB_ITEMS = ["notes", "graph", "ask-ai"] as const;

type SidebarAction = {
  id: string;
  icon: IconName;
  label: ReactNode;
  accessibilityLabel?: string;
  selected?: boolean;
  trailing?: ReactNode;
  onPress?: () => void;
};

type SidebarSection = {
  id: string;
  title?: ReactNode;
  items: SidebarAction[];
};

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const open = useAppSidebarStore((state) => state.open);
  const setOpen = useAppSidebarStore((state) => state.setOpen);
  const { activeWorkspace } = useWorkSpaces();
  const { createBlankNote } = useCreateBlankNote();
  const { openCreateFolderModal } = useFolderActions();
  const currentFolderId = useOptionsBar((state) => state.currentFolderId);
  const { folders } = useControllers();
  const { data: allFolders } = folders.useFetchAllFoldersQuery({
    enabled: open,
  });

  const currentFolder = useMemo(
    () => allFolders?.find((folder) => folder.id === currentFolderId) ?? null,
    [allFolders, currentFolderId]
  );
  const creatingArea = !currentFolder;
  const currentTab = tabNameFromPathname(pathname);
  const version =
    (Constants.expoConfig?.extra as { version?: string } | undefined)
      ?.version ??
    Constants.expoConfig?.version ??
    "";

  const close = useCallback(() => setOpen(false), [setOpen]);

  const runAndClose = useCallback(
    (action: () => void) => {
      close();
      action();
    },
    [close]
  );

  const go = useCallback(
    (href: Href) => {
      runAndClose(() => router.navigate(href));
    },
    [router, runAndClose]
  );

  const handleCreateNote = useCallback(() => {
    runAndClose(() => {
      void createBlankNote();
    });
  }, [createBlankNote, runAndClose]);

  const handleCreateFolder = useCallback(() => {
    runAndClose(() => {
      openCreateFolderModal(
        currentFolder
          ? { kind: "folder", folder: currentFolder }
          : { kind: "root" }
      );
    });
  }, [currentFolder, openCreateFolderModal, runAndClose]);

  const sections = useMemo<SidebarSection[]>(
    () => [
      {
        id: "quick-actions",
        title: <AppSidebarQuickActionsTitle />,
        items: [
          {
            id: "new-note",
            icon: "notebook-text",
            label: <FolderActionsNewNoteLabel />,
            accessibilityLabel: floatingMenuNewNoteAccessibilityLabel(),
            onPress: handleCreateNote,
          },
          {
            id: "new-folder",
            icon: creatingArea ? "area" : "folder",
            label: creatingArea ? (
              <FolderActionsNewAreaLabel />
            ) : (
              <FolderActionsNewFolderLabel />
            ),
            accessibilityLabel: creatingArea
              ? floatingMenuNewAreaAccessibilityLabel()
              : floatingMenuNewFolderAccessibilityLabel(),
            onPress: handleCreateFolder,
          },
        ],
      },
      {
        id: "tabs",
        title: <AppSidebarTabsTitle />,
        items: TAB_ITEMS.map((tab) => ({
          id: tab,
          icon: tabIconMap[tab],
          label: getTabLabel(tab),
          accessibilityLabel: getTabAccessibilityLabel(tab),
          selected: currentTab === tab,
          onPress: () => go(`/${tab}`),
        })),
      },
      {
        id: "footer",
        items: [
          {
            id: "settings",
            icon: "settings",
            label: settingsPageTitleString(),
            onPress: () => go("/settings"),
          },
          {
            id: "feedback",
            icon: "message-circle-question-mark",
            label: <SettingsFeedbackSectionTitle />,
            accessibilityLabel: settingsFeedbackGeneralLabel(),
            onPress: () =>
              runAndClose(() => {
                void openFeedbackMail(
                  String(settingsFeedbackMailSubjectFeedback())
                );
              }),
          },
          {
            id: "version",
            icon: "info",
            label: appSidebarVersionLabel(),
            trailing: (
              <Typography variant="muted" className="text-sm">
                {version}
              </Typography>
            ),
          },
        ],
      },
    ],
    [
      creatingArea,
      currentTab,
      go,
      handleCreateFolder,
      handleCreateNote,
      runAndClose,
      version,
    ]
  );

  return (
    <Sidebar open={open} onClose={close} side="left">
      <ScrollView
        className="flex-1"
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 12,
          paddingTop: 8,
          paddingBottom: 16,
          flexGrow: 1,
        }}
      >
        {activeWorkspace ? (
          <Pressable
            onPress={() => go("/settings")}
            accessibilityRole="button"
            accessibilityLabel={activeWorkspace.name}
            className="items-center gap-3 px-3 pb-8 pt-4 active:opacity-80"
          >
            <WorkspaceAvatar size="lg" />
            <Typography
              variant="h3"
              padding={false}
              numberOfLines={2}
              className="text-center"
            >
              {activeWorkspace.name}
            </Typography>
          </Pressable>
        ) : null}

        {sections.map((section, index) => (
          <View
            key={section.id}
            className={index === sections.length - 1 ? "mt-auto pt-8" : "mb-6"}
          >
            {section.title ? (
              <Typography
                variant="muted"
                padding={false}
                className="px-3 pb-2 text-xs uppercase"
              >
                {section.title}
              </Typography>
            ) : null}
            {section.items.map((item) => (
              <AppSidebarItem
                key={item.id}
                icon={item.icon}
                label={item.label}
                accessibilityLabel={item.accessibilityLabel}
                selected={item.selected}
                trailing={item.trailing}
                onPress={item.onPress}
              />
            ))}
          </View>
        ))}
      </ScrollView>
    </Sidebar>
  );
}
