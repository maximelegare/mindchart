import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { GraphSettingsFeature } from "@/features/settings/features/graphs/views";
import { SettingsGraphsSectionTitle } from "@/features/settings/features/graphs/labels/settingsGraphLabels";

export const GraphSettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsGraphsSectionTitle />}
    >
      <GraphSettingsFeature />
    </PageContainer>
  );
};
