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

export const WorkspaceAvatar = ({
  size = "md",
  workspace,
}: {
  size?: "sm" | "md" | "lg";
  workspace?: Workspace;
}) => {
  const activeWorkspaceId = useWorkspacesStore((s) => s.activeWorkspaceId);
  const workspaces = useWorkspacesStore((s) => s.workspaces);
  const activeWorkspace = workspaces.find((w) => w.id === activeWorkspaceId);
  const { colorScheme } = useColorScheme();
  const ws = workspace ?? activeWorkspace;

  if (!ws) return null;

  const sizePx = size === "sm" ? 28 : size === "lg" ? 72 : 36;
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
          size={size === "sm" ? 14 : size === "lg" ? 32 : 18}
        />
      ) : (
        <Typography
          variant={size === "sm" ? "lead" : "h3"}
          className="text-white"
          style={{ fontSize: size === "sm" ? 12 : size === "lg" ? 24 : 16 }}
        >
          {ws.name.slice(0, 2).toUpperCase()}
        </Typography>
      )}
    </View>
  );
};
