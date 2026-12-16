import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";

import { SettingsFeature } from "@/features/settings/views";
import {
  SETTINGS_WORKSPACE_BADGE_OVERLAP,
  SettingsWorkspaceBadge,
  SettingsWorkspaceHero,
} from "@/features/settings/components/settingsWorkspaceHero";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";

export const SettingsPage = () => {
  return (
    <PageContainer
      headerBadge={<SettingsWorkspaceBadge />}
      headerBadgeOverlap={SETTINGS_WORKSPACE_BADGE_OVERLAP}
      optionsHeader={<SettingsWorkspaceHero />}
      collapsingHeader
      transparentHeader
      headerVariant="tab"
      title={settingsPageTitleString()}
      pageTopRadius={36}
      gradientExtension={100}
    >
      <SettingsFeature />
    </PageContainer>
  );
};
