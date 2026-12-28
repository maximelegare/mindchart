import { Stack } from "expo-router";
import { settingsGraphsPageTitle } from "@/features/settings/features/graphs/labels/settingsGraphLabels";

export default function GraphSettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, header: () => null }}>
      <Stack.Screen
        name="index"
        options={{
          title: settingsGraphsPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
    </Stack>
  );
}
