import { useEffect, useState, type ReactNode } from "react";
import { Alert, View } from "react-native";
import { PressableScale } from "pressto";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
import type { Workspace } from "@/features/workspaces/context/workspacesContext";
import { Typography } from "@/components/ui/typography";
import { WorkspaceAvatar } from "@/features/workspaces/features/manageWorkspaces/components/workspaceAvatar";
import { Icon } from "@/components/ui/icons/icon";
import { hasKeyForWorkspace } from "@/features/workspaces/services/workspaceKeyService";
import { WorkspaceKeyMissingError } from "@/features/workspaces/services/workspaceKeyErrors";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  settingsWorkspaceUnavailableAlertMessage,
  settingsWorkspaceUnavailableAlertTitle,
  settingsWorkspaceSwitchFailedAlertTitle,
} from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

export const ManageWorkspaceLayout = ({
  children,
}: {
  children?: ReactNode;
}) => {
  const { workspaces, activeWorkspaceId, switchWorkspace } = useWorkSpaces();
  const { colorScheme } = useColorScheme();

  const [hasKeyByWorkspaceId, setHasKeyByWorkspaceId] = useState<
    Record<string, boolean>
  >({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        workspaces.map(
          async (w) =>
            [w.id, await hasKeyForWorkspace(w.id)] as [string, boolean]
        )
      );
      if (!cancelled) {
        setHasKeyByWorkspaceId(Object.fromEntries(entries));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [workspaces]);

  const handleSwitch = async (workspace: Workspace) => {
    try {
      await switchWorkspace(workspace.id);
    } catch (error) {
      if (error instanceof WorkspaceKeyMissingError) {
        Alert.alert(
          settingsWorkspaceUnavailableAlertTitle(),
          settingsWorkspaceUnavailableAlertMessage()
        );
        return;
      }
      const message =
        error instanceof Error ? error.message : String(error ?? "");
      Alert.alert(settingsWorkspaceSwitchFailedAlertTitle(), message);
    }
  };

  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: hsl("border", colorScheme),
        borderRadius: 16,
        overflow: "hidden",
      }}
    >
      {workspaces.map((workspace, index) => {
        const isActive = workspace.id === activeWorkspaceId;
        const hasKey = hasKeyByWorkspaceId[workspace.id] ?? false;
        const showDivider = index < workspaces.length - 1 || !!children;
        return (
          <PressableScale
            key={workspace.id}
            onPress={() => {
              if (!isActive) handleSwitch(workspace);
            }}
            disabled={isActive}
            accessibilityRole="button"
            accessibilityState={{ selected: isActive, disabled: isActive }}
            accessibilityLabel={workspace.name}
            shouldCancelWhenOutside={false}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 12,
              paddingVertical: 12,
              paddingHorizontal: 14,
              opacity: isActive || hasKey ? 1 : 0.55,
              borderBottomWidth: showDivider ? 1 : 0,
              borderBottomColor: hsl("border", colorScheme),
            }}
          >
            <WorkspaceAvatar workspace={workspace} />
            <Typography
              variant="h3"
              padding={false}
              numberOfLines={1}
              className="flex-1"
            >
              {workspace.name}
            </Typography>
            {isActive ? <Icon name="check" size={18} color="primary" /> : null}
          </PressableScale>
        );
      })}
      {children}
    </View>
  );
};
