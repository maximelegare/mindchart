import * as React from "react";
import { View } from "react-native";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { AppearanceSettingsSection } from "@/features/settings/features/appearance/components/appearanceSettingsSection";
import { LanguageSettingSection } from "@/features/settings/features/translations/components/languageSetting";
import { AiSettingsSection } from "@/features/settings/features/ai/components/aiSettingsSection";
import { WorkspacesSettingsSection } from "@/features/settings/features/workspaces/components/workspacesSettingsSection";
import { PrivacySettingsSection } from "@/features/settings/features/privacy/components/privacySettingsSection";
import { AboutSettingsSection } from "@/features/settings/features/aboutApp/components/aboutSettingsSection";
import { FeedbackSettingsSection } from "@/features/settings/features/feedback/components/feedbackSettingsSection";
import { DeveloperSettingsSection } from "@/features/settings/features/developer/components/developerSettingsSection";

export const SettingsFeature = () => {
  return (
    <View className="flex-col gap-4" style={{ paddingTop: 28 }}>
      <View>
        <AppearanceSettingsSection />
        <LanguageSettingSection />
        <PrivacySettingsSection />
        <AiSettingsSection />
        <WorkspacesSettingsSection />
        <AboutSettingsSection />
        <FeedbackSettingsSection />
        <DeveloperSettingsSection />
      </View>

      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
};
