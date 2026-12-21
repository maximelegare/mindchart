import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsWorkspacesSectionTitle,
  settingsWorkspacesRowDescription,
} from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

export function WorkspacesSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsWorkspacesSectionTitle />}
      icon="layers"
      description={settingsWorkspacesRowDescription()}
      onPress={() => push("/settings/workspaces")}
    />
  );
}
