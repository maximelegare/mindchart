import { Icon } from "@/components/ui/icons/icon";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
import { useWorkspaceEditSheet } from "@/features/workspaces/features/manageWorkspaces/components/workspaceEditSheet";
import { Button, Typography } from "@/components/ui";
import { View, StyleSheet } from "react-native";
import { PressableScale } from "pressto";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  settingsActionCreate,
  settingsActionNew,
} from "@/features/settings/settingsLabels";
import {
  settingsWorkspaceCreateDescription,
  settingsWorkspaceNewButtonLabel,
} from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

type Props = {
  onCreated?: () => void;
};

export const useOpenCreateWorkspace = (onCreated?: () => void) => {
  const { createWorkspace } = useWorkSpaces();
  const { openWorkspaceEditSheet, closeWorkspaceEditSheet } =
    useWorkspaceEditSheet();

  return () => {
    openWorkspaceEditSheet({
      mode: "create",
      confirmLabel: settingsActionCreate(),
      description: settingsWorkspaceCreateDescription(),
      onConfirm: async ({ name, color, icon }) => {
        closeWorkspaceEditSheet();
        await createWorkspace(name, { color, icon });
        onCreated?.();
      },
    });
  };
};

export const CreateWorkspaceRow = ({ onCreated }: Props) => {
  const open = useOpenCreateWorkspace(onCreated);

  return (
    <Button variant="default" className="w-full" onPress={open}>
      <View className="flex-row items-center gap-2">
        <Icon name="plus" color="background" />
        <Typography>{settingsActionNew()}</Typography>
      </View>
    </Button>
  );
};

const PLUS_SIZE = 36;

export const CreateWorkspaceCardRow = ({ onCreated }: Props) => {
  const open = useOpenCreateWorkspace(onCreated);
  const { colorScheme } = useColorScheme();

  return (
    <PressableScale
      onPress={open}
      accessibilityRole="button"
      accessibilityLabel={settingsWorkspaceNewButtonLabel()}
      shouldCancelWhenOutside={false}
      style={styles.row}
    >
      <View
        style={[styles.plus, { backgroundColor: hsl("muted", colorScheme) }]}
      >
        <Icon name="plus" size={18} color="foreground" />
      </View>
      <Typography variant="h3" padding={false}>
        {settingsWorkspaceNewButtonLabel()}
      </Typography>
    </PressableScale>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  plus: {
    width: PLUS_SIZE,
    height: PLUS_SIZE,
    borderRadius: PLUS_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
