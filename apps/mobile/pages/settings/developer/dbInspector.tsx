import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { DatabaseInspectorFeature } from "@/features/settings/features/developer/features/inspector/views";
import { settingsDbInspectorPageTitle } from "@/features/settings/settingsLabels";

export const DatabaseInspectorPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={settingsDbInspectorPageTitle()}
    >
      <DatabaseInspectorFeature />
    </PageContainer>
  );
};
