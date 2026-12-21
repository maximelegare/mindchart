import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsDeveloperSectionTitle } from "@/features/settings/settingsLabels";

export function DeveloperSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsDeveloperSectionTitle />}
      icon="brackets-curly"
      onPress={() => push("/settings/developer")}
    />
  );
}
