import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsGraphsSectionTitle,
  settingsGraphsRowDescription,
} from "../labels/settingsGraphLabels";

export function GraphSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsGraphsSectionTitle />}
      icon="graph"
      description={settingsGraphsRowDescription()}
      onPress={() => push("/settings/graphs")}
    />
  );
}
