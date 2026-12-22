import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsDeveloperSectionTitle,
  settingsDeveloperRowDescription,
} from "@/features/settings/settingsLabels";

export function DeveloperSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsDeveloperSectionTitle />}
      icon="brackets-curly"
      description={settingsDeveloperRowDescription()}
      onPress={() => push("/settings/developer")}
    />
  );
}
