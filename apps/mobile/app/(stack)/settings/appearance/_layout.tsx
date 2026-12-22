import { Stack } from "expo-router";
import { settingsAppearancePageTitle } from "@/features/settings/settingsLabels";

export default function AppearanceSettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, header: () => null }}>
      <Stack.Screen
        name="index"
        options={{
          title: settingsAppearancePageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
    </Stack>
  );
}
