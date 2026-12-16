import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { DeveloperSettingsFeature } from "@/features/settings/features/developer/views";
import { settingsDeveloperOptionsPageTitle } from "@/features/settings/settingsLabels";

export const DeveloperSettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={settingsDeveloperOptionsPageTitle()}
    >
      <DeveloperSettingsFeature />
    </PageContainer>
  );
};
