import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsAppearanceSectionTitle } from "@/features/settings/settingsLabels";

export function AppearanceSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsAppearanceSectionTitle />}
      icon="palette"
      showTopDivider
      onPress={() => push("/settings/appearance")}
    />
  );
}
