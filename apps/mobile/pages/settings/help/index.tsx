import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { HelpAndFeedbackFeature } from "@/features/settings/features/helpAndFeedback/views";
import { SettingsHelpAndFeedbackSectionTitle } from "@/features/settings/settingsLabels";

export const HelpAndFeedbackPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsHelpAndFeedbackSectionTitle />}
    >
      <HelpAndFeedbackFeature />
    </PageContainer>
  );
};
