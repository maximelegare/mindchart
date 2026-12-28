import { Stack } from "expo-router";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  settingsAboutPageTitle,
  settingsHelpAndFeedbackPageTitle,
  settingsAppearancePageTitle,
  settingsDeveloperOptionsPageTitle,
  settingsPageTitleString,
  settingsPrivacyPageTitle,
} from "@/features/settings/settingsLabels";
import { settingsLocalAiPageTitle } from "@/features/settings/features/ai/labels/settingsAiLabels";
import { settingsWorkspacesPageTitle } from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";
import { settingsGraphsPageTitle } from "@/features/settings/features/graphs/labels/settingsGraphLabels";

export default function SettingsLayout() {
  const { colorScheme } = useColorScheme();

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        header: () => null,
        contentStyle: {
          backgroundColor: hsl("background", colorScheme),
        },
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: settingsPageTitleString(), headerShown: false }}
      />
      <Stack.Screen
        name="appearance"
        options={{
          title: settingsAppearancePageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="developer"
        options={{
          title: settingsDeveloperOptionsPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="ai"
        options={{
          title: settingsLocalAiPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="privacy"
        options={{
          title: settingsPrivacyPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="workspaces"
        options={{
          title: settingsWorkspacesPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="graphs"
        options={{
          title: settingsGraphsPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="aboutApp"
        options={{
          title: settingsAboutPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
      <Stack.Screen
        name="help"
        options={{
          title: settingsHelpAndFeedbackPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
    </Stack>
  );
}
