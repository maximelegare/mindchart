import { View } from "react-native";
import List from "@/components/ui/list";
import { ThemeSettingItem } from "@/features/settings/theme/ThemeItem";

export function AppearanceSettingsFeature() {
  return (
    <View className="flex-col gap-4">
      <List variant="plain">
        <ThemeSettingItem surface="none" />
      </List>
    </View>
  );
}
