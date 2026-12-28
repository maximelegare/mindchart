import { View } from "react-native";
import { SwitchSetting } from "@/features/settings/components/switchSetting";
import { useGraphSettingsPreferences } from "@/features/settings/context/graph";
import {
  settingsLimitFolderDepthAccessibilityLabel,
  settingsLimitFolderDepthDescription,
  settingsLimitFolderDepthTitle,
} from "../labels/settingsGraphLabels";

export function GraphSettingsFeature() {
  const limitFolderDepth = useGraphSettingsPreferences(
    (state) => state.limitFolderDepth
  );
  const setLimitFolderDepth = useGraphSettingsPreferences(
    (state) => state.setLimitFolderDepth
  );

  return (
    <View className="flex-col">
      <SwitchSetting
        title={settingsLimitFolderDepthTitle()}
        description={settingsLimitFolderDepthDescription()}
        checked={limitFolderDepth}
        onCheckedChange={setLimitFolderDepth}
        accessibilityLabel={settingsLimitFolderDepthAccessibilityLabel()}
      />
    </View>
  );
}
