import * as React from "react";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { WorkspaceSettingsFeature } from "@/features/settings/features/workspaces/views";
import { SettingsWorkspacesSectionTitle } from "@/features/settings/features/workspaces/labels/settingsWorkspacesLabels";

export const WorkspaceSettingsPage = () => {
  return (
    <PageContainer
      headerVariant="tab"
      chrome="plain"
      title={<SettingsWorkspacesSectionTitle />}
    >
      <WorkspaceSettingsFeature />
    </PageContainer>
  );
};
