import { View, StyleSheet } from "react-native";
import { PressableScale } from "pressto";
import { Typography } from "@/components/ui";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { WorkspaceAvatar } from "@/features/workspaces/features/manageWorkspaces/components/workspaceAvatar";
import { useWorkspaceEditSheet } from "@/features/workspaces/features/manageWorkspaces/components/workspaceEditSheet";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  settingsActionSave,
  settingsStatusNone,
} from "@/features/settings/settingsLabels";
import {
  settingsWorkspaceEditAvatarLabel,
  settingsWorkspaceEditDescription,
} from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

const AVATAR_SIZE = 88;
const RING = 4;
const BADGE_SIZE = AVATAR_SIZE + RING * 2;
const EDIT_SIZE = 28;
const TOP_RADIUS = 36;

export const SETTINGS_WORKSPACE_BADGE_OVERLAP = BADGE_SIZE / 2;

export const SettingsWorkspaceBadge = () => {
  const { activeWorkspace, renameWorkspace } = useWorkSpaces();
  const { openWorkspaceEditSheet, closeWorkspaceEditSheet } =
    useWorkspaceEditSheet();
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("background", colorScheme);
  const editBackground = hsl("background", colorScheme);
  const editBorder = hsl("border", colorScheme);

  if (!activeWorkspace) return null;

  const openEdit = () => {
    openWorkspaceEditSheet({
      mode: "edit",
      initialName: activeWorkspace.name,
      initialColor: activeWorkspace.color,
      initialIcon: activeWorkspace.icon as IconName | undefined,
      confirmLabel: settingsActionSave(),
      description: settingsWorkspaceEditDescription(),
      onConfirm: async ({ name, color, icon }) => {
        await renameWorkspace(activeWorkspace.id, name, { color, icon });
        closeWorkspaceEditSheet();
      },
    });
  };

  return (
    <View style={[styles.badge, { backgroundColor }]}>
      <WorkspaceAvatar size="xl" workspace={activeWorkspace} />
      <PressableScale
        onPress={openEdit}
        accessibilityRole="button"
        accessibilityLabel={settingsWorkspaceEditAvatarLabel()}
        shouldCancelWhenOutside={false}
        style={[
          styles.edit,
          {
            backgroundColor: editBackground,
            borderColor: editBorder,
          },
        ]}
      >
        <Icon name="pencil" size={14} color="foreground" />
      </PressableScale>
    </View>
  );
};

export const SettingsWorkspaceHero = () => {
  const { activeWorkspace } = useWorkSpaces();
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("background", colorScheme);
  const name = activeWorkspace?.name ?? settingsStatusNone();

  return (
    <View
      style={[
        styles.sheet,
        {
          backgroundColor,
          paddingTop: SETTINGS_WORKSPACE_BADGE_OVERLAP + 10,
        },
      ]}
      collapsable={false}
    >
      <Typography
        variant="h3"
        padding={false}
        numberOfLines={2}
        className="text-center"
      >
        {name}
      </Typography>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    width: BADGE_SIZE,
    height: BADGE_SIZE,
    borderRadius: BADGE_SIZE / 2,
    padding: RING,
    alignItems: "center",
    justifyContent: "center",
  },
  edit: {
    position: "absolute",
    right: 0,
    top: 0,
    width: EDIT_SIZE,
    height: EDIT_SIZE,
    borderRadius: EDIT_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
  },
  sheet: {
    borderTopLeftRadius: TOP_RADIUS,
    borderTopRightRadius: TOP_RADIUS,
    overflow: "hidden",
    width: "100%",
    paddingBottom: 16,
    paddingHorizontal: 24,
    alignItems: "center",
  },
});
