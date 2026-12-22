import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";

import { SettingsFeature } from "@/features/settings/views";
import { SETTINGS_WORKSPACE_BADGE_OVERLAP } from "@/features/settings/components/settingsWorkspaceHero";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";

export const SettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      title={settingsPageTitleString()}
      pageTopRadius={36}
      gradientExtension={64}
      contentOverlap={SETTINGS_WORKSPACE_BADGE_OVERLAP}
      scrollOverGradient
      collapsingHeader
      transparentHeader
    >
      <SettingsFeature />
    </PageContainer>
  );
};
