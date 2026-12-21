import * as React from "react";
import { View } from "react-native";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { useRouter } from "expo-router";
import ListItem from "@/components/ui/list-item";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { AppearanceSettingsSection } from "@/features/settings/features/appearance/components/appearanceSettingsSection";
import { LanguageSettingSection } from "@/features/settings/features/translations/components/languageSetting";
import { AiSettingsSection } from "@/features/settings/features/ai/components/aiSettingsSection";
import { WorkspacesSettingsSection } from "@/features/settings/features/workspaces/components/workspacesSettingsSection";
import { PrivacySettingsSection } from "@/features/settings/features/privacy/components/privacySettingsSection";
import { AppVersionFeature } from "@/features/settings/features/aboutApp/features/appVersion";
import { FeedbackSettingsSection } from "@/features/settings/features/feedback/components/feedbackSettingsSection";
import {
  SettingsAboutSectionTitle,
  SettingsDeveloperSectionTitle,
  settingsDeveloperOptionsLabel,
} from "@/features/settings/settingsLabels";

export const SettingsFeature = () => {
  const { push } = useRouter();

  return (
    <View className="flex-col gap-4" style={{ paddingTop: 28 }}>
      <View>
        <AppearanceSettingsSection />
        <LanguageSettingSection />
        <PrivacySettingsSection />
        <AiSettingsSection />
        <WorkspacesSettingsSection />
      </View>
      <SettingsSection
        title={<SettingsAboutSectionTitle />}
        icon="info"
        listVariant="plain"
      >
        <AppVersionFeature />
      </SettingsSection>
      <FeedbackSettingsSection />
      <SettingsSection
        title={<SettingsDeveloperSectionTitle />}
        icon="brackets-curly"
        showDivider={false}
      >
        <ListItem
          label={settingsDeveloperOptionsLabel()}
          borderBottom={false}
          onPress={() => push("/settings/developer")}
        />
      </SettingsSection>

      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
};
