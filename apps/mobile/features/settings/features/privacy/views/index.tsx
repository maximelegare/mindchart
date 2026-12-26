import { View } from "react-native";
import { LockScreenSettingsSection } from "@/features/lockScreen/views/lockScreenSettingsSection";

export function PrivacySettingsFeature() {
  return (
    <View className="flex-col">
      <LockScreenSettingsSection />
    </View>
  );
}
