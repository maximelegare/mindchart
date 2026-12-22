import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsPrivacySectionTitle,
  settingsPrivacyRowDescription,
} from "@/features/settings/settingsLabels";

export function PrivacySettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsPrivacySectionTitle />}
      icon="lock-keyhole"
      description={settingsPrivacyRowDescription()}
      onPress={() => push("/settings/privacy")}
    />
  );
}
