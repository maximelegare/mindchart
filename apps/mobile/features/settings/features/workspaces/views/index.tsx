import { View } from "react-native";
import ListItem from "@/components/ui/list-item";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { RecoveryPassphraseFeature } from "@/features/settings/features/recoveryPassword/views/recoveryPassword";
import { useOpenCreateWorkspace } from "../components/newWorkspaces/createWorkspaceRow";
import { useImportWorkspace } from "@/features/workspaces/features/importWorkspace/hooks/useImportWorkspace";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
import { useWorkspaceEditSheet } from "@/features/workspaces/features/manageWorkspaces/components/workspaceEditSheet";
import { useSecuritySettingsPreferences } from "@/features/settings/context/security";
import type { IconName } from "@/components/ui/icons/icon-registry";
import {
  settingsActionSave,
  settingsStatusDisabled,
  settingsStatusEnabled,
} from "@/features/settings/settingsLabels";
import {
  settingsRecoveryPassphraseRowLabel,
  settingsWorkspaceCreateRowLabel,
  settingsWorkspaceEditDescription,
  settingsWorkspaceEditRowLabel,
  settingsWorkspaceImportRowLabel,
} from "../labels/settingsWorkspacesLabels";

export function WorkspaceSettingsFeature() {
  const openCreate = useOpenCreateWorkspace();
  const { importWorkspace } = useImportWorkspace();
  const { activeWorkspace, renameWorkspace } = useWorkSpaces();
  const { openWorkspaceEditSheet, closeWorkspaceEditSheet } =
    useWorkspaceEditSheet();
  const recoveryPassphraseEnabled = useSecuritySettingsPreferences(
    (s) => s.recoveryPassphraseEnabled
  );

  const openEdit = () => {
    if (!activeWorkspace) return;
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
    <View className="flex-col gap-4">
      <View>
        <ListItem
          surface="none"
          label={settingsWorkspaceCreateRowLabel()}
          onPress={openCreate}
        />
        <ListItem
          surface="none"
          label={settingsWorkspaceImportRowLabel()}
          borderBottom={false}
          onPress={() => {
            void importWorkspace();
          }}
        />
      </View>

      <ListItem
        surface="none"
        label={settingsWorkspaceEditRowLabel()}
        borderBottom={false}
        onPress={openEdit}
      />

      <SettingsSheetRow
        label={settingsRecoveryPassphraseRowLabel()}
        status={
          recoveryPassphraseEnabled
            ? settingsStatusEnabled()
            : settingsStatusDisabled()
        }
        statusTone={recoveryPassphraseEnabled ? "success" : "warning"}
        sheetTitle={settingsRecoveryPassphraseRowLabel()}
        snapPoints={["100%"]}
        surface="none"
        borderBottom={false}
      >
        <RecoveryPassphraseFeature />
      </SettingsSheetRow>

      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
}
