import { View } from "react-native";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { AboutAppFeature } from "@/features/settings/features/aboutApp/views";
import { FeedbackSettingsGroup } from "@/features/settings/features/feedback/components/feedbackSettingsGroup";

export function HelpAndFeedbackFeature() {
  return (
    <View className="flex-col gap-6">
      <FeedbackSettingsGroup />
      <AboutAppFeature />
      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
}
