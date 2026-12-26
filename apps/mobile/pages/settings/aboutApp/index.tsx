import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { AboutAppFeature } from "@/features/settings/features/aboutApp/views";
import { SettingsAboutSectionTitle } from "@/features/settings/settingsLabels";

export const AboutAppPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsAboutSectionTitle />}
    >
      <AboutAppFeature />
    </PageContainer>
  );
};
