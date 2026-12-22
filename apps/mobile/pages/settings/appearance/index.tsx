import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { AppearanceSettingsFeature } from "@/features/settings/features/appearance/views";
import { settingsAppearancePageTitle } from "@/features/settings/settingsLabels";

export const AppearanceSettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={settingsAppearancePageTitle()}
    >
      <AppearanceSettingsFeature />
    </PageContainer>
  );
};
