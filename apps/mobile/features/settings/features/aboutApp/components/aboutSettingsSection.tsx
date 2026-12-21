import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { SettingsAboutSectionTitle } from "@/features/settings/settingsLabels";

export function AboutSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsAboutSectionTitle />}
      icon="info"
      onPress={() => push("/settings/aboutApp")}
    />
  );
}
