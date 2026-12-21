import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsWorkspacesSectionTitle } from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

export function WorkspacesSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsWorkspacesSectionTitle />}
      icon="layers"
      onPress={() => push("/settings/workspaces")}
    />
  );
}
