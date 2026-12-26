import React from "react";
import { LinearGradient } from "expo-linear-gradient";
import { StyleSheet, View } from "react-native";
import type { Workspace } from "@/features/workspaces/context/workspacesContext";
import { useWorkspacesStore } from "@/features/workspaces/context/workspacesContext";
import { Typography } from "@/components/ui";
import { Icon } from "@/components/ui/icons/icon";
import { IconName } from "@/components/ui/icons/icon-registry";
import {
  DEFAULT_WORKSPACE_COLOR,
  parseWorkspaceColor,
} from "@/features/workspaces/utils/workspaceColor";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";

const AVATAR_SIZES = {
  sm: { px: 28, icon: 14, font: 12, variant: "lead" },
  md: { px: 36, icon: 18, font: 16, variant: "h3" },
  lg: { px: 72, icon: 32, font: 24, variant: "h3" },
  xl: { px: 88, icon: 40, font: 28, variant: "h2" },
} as const;

export const WorkspaceAvatar = ({
  size = "md",
  workspace,
}: {
  size?: keyof typeof AVATAR_SIZES;
  workspace?: Workspace;
}) => {
  const activeWorkspaceId = useWorkspacesStore((s) => s.activeWorkspaceId);
  const workspaces = useWorkspacesStore((s) => s.workspaces);
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const { colorScheme } = useColorScheme();
  const ws = workspace ?? activeWorkspace;

  if (!ws) return null;

  const {
    px: sizePx,
    icon: iconSize,
    font: fontSize,
    variant,
  } = AVATAR_SIZES[size];
  const radius = sizePx / 2;
  const gradientColors =
    parseWorkspaceColor(ws.color) ?? DEFAULT_WORKSPACE_COLOR;

  return (
    <View
      style={{
        width: sizePx,
        height: sizePx,
        borderRadius: radius,
        overflow: "hidden",
        borderWidth: 1,
        borderColor: hsl("background", colorScheme, 20),
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[StyleSheet.absoluteFillObject, { borderRadius: radius }]}
        pointerEvents="none"
      />
      {ws.icon ? (
        <Icon
          hslColor="hsl(0, 0%, 100%)"
          name={ws.icon as IconName}
          size={iconSize}
        />
      ) : (
        <Typography
          variant={variant}
          className="text-white"
          style={{ fontSize }}
        >
          {ws.name.slice(0, 2).toUpperCase()}
        </Typography>
      )}
    </View>
  );
};
