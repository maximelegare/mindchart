import { View } from "react-native";
import ListItem from "@/components/ui/list-item";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { SettingsGroupTitle } from "@/features/settings/components/settingsGroupTitle";
import { openFeedbackMail } from "../services/openFeedbackMail";
import {
  SettingsFeedbackSectionTitle,
  settingsFeedbackBugReportLabel,
  settingsFeedbackFeatureIdeaLabel,
  settingsFeedbackGeneralLabel,
  settingsFeedbackMailSubjectBugReport,
  settingsFeedbackMailSubjectFeatureIdea,
  settingsFeedbackMailSubjectFeedback,
} from "../labels/settingsFeedbackLabels";

function FeedbackMailRow({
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
  return (
    <ListItem
      surface="none"
      label={label}
      borderBottom={borderBottom}
      itemLeft={() => <Icon name={icon} color="foreground" size={18} />}
      onPress={() => {
        void openFeedbackMail(subject);
      }}
    />
  );
}

export function FeedbackSettingsGroup() {
  return (
    <View>
      <SettingsGroupTitle>
        <SettingsFeedbackSectionTitle />
      </SettingsGroupTitle>
      <FeedbackMailRow
        icon="bug"
        label={settingsFeedbackBugReportLabel()}
        subject={String(settingsFeedbackMailSubjectBugReport())}
      />
      <FeedbackMailRow
        icon="message-circle-question-mark"
        label={settingsFeedbackGeneralLabel()}
        subject={String(settingsFeedbackMailSubjectFeedback())}
      />
      <FeedbackMailRow
        icon="lightbulb"
        label={settingsFeedbackFeatureIdeaLabel()}
        subject={String(settingsFeedbackMailSubjectFeatureIdea())}
        borderBottom={false}
      />
    </View>
  );
}
