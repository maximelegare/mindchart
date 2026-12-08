import { fbs } from "fbtee";

export function appSidebarMenuAccessibilityLabel() {
  return fbs("Open menu", "Accessibility label for the header menu button");
}

export function AppSidebarQuickActionsTitle() {
  return <fbt desc="App sidebar section: quick actions">Quick actions</fbt>;
}

export function AppSidebarTabsTitle() {
  return <fbt desc="App sidebar section: tabs">Tabs</fbt>;
}

export function appSidebarVersionLabel() {
  return fbs("Version", "App sidebar footer: app version");
}
