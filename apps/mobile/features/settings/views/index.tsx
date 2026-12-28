import * as React from "react";
import { View } from "react-native";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { AppearanceSettingsSection } from "@/features/settings/features/appearance/components/appearanceSettingsSection";
import { LanguageSettingSection } from "@/features/settings/features/translations/components/languageSetting";
import { AiSettingsSection } from "@/features/settings/features/ai/components/aiSettingsSection";
import { WorkspacesSettingsSection } from "@/features/settings/features/workspaces/components/workspacesSettingsSection";
import { GraphSettingsSection } from "@/features/settings/features/graphs/components/graphSettingsSection";
import { PrivacySettingsSection } from "@/features/settings/features/privacy/components/privacySettingsSection";
import { HelpAndFeedbackSettingsSection } from "@/features/settings/features/helpAndFeedback/components/helpAndFeedbackSettingsSection";
import { DeveloperSettingsSection } from "@/features/settings/features/developer/components/developerSettingsSection";
import {
  SETTINGS_WORKSPACE_BADGE_OVERLAP,
  SettingsWorkspaceBadge,
  SettingsWorkspaceHero,
} from "@/features/settings/components/settingsWorkspaceHero";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";

export const SettingsFeature = () => {
  const { colorScheme } = useColorScheme();
  const sheetColor = hsl("background", colorScheme);

  return (
    <View>
      <View
        style={{
          backgroundColor: sheetColor,
          borderTopLeftRadius: 36,
          borderTopRightRadius: 36,
          marginTop: SETTINGS_WORKSPACE_BADGE_OVERLAP,
          paddingTop: SETTINGS_WORKSPACE_BADGE_OVERLAP,
        }}
      >
        <SettingsWorkspaceHero />
        <View className="flex-col gap-4" style={{ paddingHorizontal: 8 }}>
          <View>
            <WorkspacesSettingsSection />
            <AiSettingsSection />
            <PrivacySettingsSection />
            <AppearanceSettingsSection />
            <LanguageSettingSection />
            <GraphSettingsSection />
            <HelpAndFeedbackSettingsSection />
            <DeveloperSettingsSection />
          </View>

          <SpaceFiller
            sizes={{
              marginBottom: ["TAB_BAR_HEIGHT", "safeBottom"],
            }}
          />
        </View>
      </View>
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          alignItems: "center",
          zIndex: 2,
        }}
      >
        <SettingsWorkspaceBadge />
      </View>
    </View>
  );
};
