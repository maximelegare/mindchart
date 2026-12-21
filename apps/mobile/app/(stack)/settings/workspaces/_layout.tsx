import { Stack } from "expo-router";
import { settingsWorkspacesPageTitle } from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

export const unstable_settings = {
  initialRouteName: "index",
};

export default function WorkspacesSettingsLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, header: () => null }}>
      <Stack.Screen
        name="index"
        options={{
          title: settingsWorkspacesPageTitle(),
          headerShown: false,
          header: () => null,
        }}
      />
    </Stack>
  );
}
