import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { PrivacySettingsFeature } from "@/features/settings/features/privacy/views";
import { SettingsPrivacySectionTitle } from "@/features/settings/settingsLabels";

export const PrivacySettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsPrivacySectionTitle />}
    >
      <PrivacySettingsFeature />
    </PageContainer>
  );
};
