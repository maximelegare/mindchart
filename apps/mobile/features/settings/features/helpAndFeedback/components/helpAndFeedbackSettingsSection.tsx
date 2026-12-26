import { useRouter } from "expo-router";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import {
  SettingsHelpAndFeedbackSectionTitle,
  settingsHelpAndFeedbackRowDescription,
} from "@/features/settings/settingsLabels";

export function HelpAndFeedbackSettingsSection() {
  const { push } = useRouter();

  return (
    <SettingsSection
      title={<SettingsHelpAndFeedbackSectionTitle />}
      icon="message-circle-question-mark"
      description={settingsHelpAndFeedbackRowDescription()}
      onPress={() => push("/settings/help")}
    />
  );
}
