import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { LocalAiSettingsFeature } from "@/features/settings/features/ai/local/localAiSettingsFeature";
import { SettingsAiSectionTitle } from "@/features/settings/features/ai/labels/settingsAiLabels";

export const AiSettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsAiSectionTitle />}
    >
      <LocalAiSettingsFeature />
    </PageContainer>
  );
};
