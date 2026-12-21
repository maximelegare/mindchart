import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { useWorkSpaces } from "@/features/workspaces/hooks/useWorkSpaces";
import { SettingsWorkspacesSectionTitle } from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";
import { settingsStatusNone } from "@/features/settings/settingsLabels";

export function WorkspacesSettingsSection() {
  const { push } = useRouter();
  const { activeWorkspace } = useWorkSpaces();

  return (
    <SettingsSection
      title={<SettingsWorkspacesSectionTitle />}
      icon="layers"
      value={activeWorkspace?.name ?? settingsStatusNone()}
      onPress={() => push("/settings/workspaces")}
    />
  );
}
