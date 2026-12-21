import { useRef } from "react";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";
import type { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import ListItem from "@/components/ui/list-item";
import { Typography } from "@/components/ui";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { SettingsSection } from "@/features/settings/components/settingsSection";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { openFeedbackMail } from "../services/openFeedbackMail";
import {
  SettingsFeedbackSectionTitle,
  settingsFeedbackRowDescription,
  SettingsFeedbackSheetDescription,
  settingsFeedbackBugReportLabel,
  settingsFeedbackFeatureIdeaLabel,
  settingsFeedbackGeneralLabel,
  settingsFeedbackMailSubjectBugReport,
  settingsFeedbackMailSubjectFeatureIdea,
  settingsFeedbackMailSubjectFeedback,
} from "../labels/settingsFeedbackLabels";

function FeedbackOption({
  icon,
  label,
  subject,
  borderBottom = true,
}: {
  icon: IconName;
  label: string;
  subject: string;
  borderBottom?: boolean;
}) {
  const { dismiss } = useBottomSheetModal();

  return (
    <ListItem
      surface="none"
      label={label}
      borderBottom={borderBottom}
      itemLeft={() => <Icon name={icon} color="foreground" size={18} />}
      onPress={() => {
        dismiss();
        void openFeedbackMail(subject);
      }}
    />
  );
}

function FeedbackSheetBody() {
  return (
    <BottomSheetView className="bg-background px-4 pb-8">
      <Typography variant="p" className="text-muted-foreground pb-4">
        <SettingsFeedbackSheetDescription />
      </Typography>
      <FeedbackOption
        icon="bug"
        label={settingsFeedbackBugReportLabel()}
        subject={String(settingsFeedbackMailSubjectBugReport())}
      />
      <FeedbackOption
        icon="message-circle-question-mark"
        label={settingsFeedbackGeneralLabel()}
        subject={String(settingsFeedbackMailSubjectFeedback())}
      />
      <FeedbackOption
        icon="lightbulb"
        label={settingsFeedbackFeatureIdeaLabel()}
        subject={String(settingsFeedbackMailSubjectFeatureIdea())}
        borderBottom={false}
      />
    </BottomSheetView>
  );
}

export function FeedbackSettingsSection() {
  const sheetRef = useRef<BottomSheetModalMethods>(null);
  const { colorScheme } = useColorScheme();

  return (
    <BottomSheet>
      <SettingsSection
        title={<SettingsFeedbackSectionTitle />}
        icon="message-circle-question-mark"
        description={settingsFeedbackRowDescription()}
        onPress={() => sheetRef.current?.present()}
      />
      <BottomSheetContent
        ref={sheetRef}
        stackBehavior="push"
        enableDynamicSizing={false}
        snapPoints={["45%"]}
        backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
      >
        <BottomSheetHeader className="bg-background">
          <Typography variant="h3" padding={false}>
            <SettingsFeedbackSectionTitle />
          </Typography>
        </BottomSheetHeader>
        <FeedbackSheetBody />
      </BottomSheetContent>
    </BottomSheet>
  );
}
