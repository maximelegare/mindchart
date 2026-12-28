import { fbs } from "fbtee";

export function SettingsGraphsSectionTitle() {
  return <fbt desc="Settings section: graphs">Graphs</fbt>;
}

export function settingsGraphsRowDescription() {
  return fbs("Folder depth", "Settings row description: graph options");
}

export function settingsGraphsPageTitle() {
  return fbs("Graphs", "Graph settings page title");
}

export function settingsLimitFolderDepthTitle() {
  return fbs("Limit folder depth", "Graph settings toggle: limit folder depth");
}

export function settingsLimitFolderDepthDescription() {
  return fbs(
    "Keep folders to 3 levels so the graph stays readable.",
    "Graph settings toggle description: limit folder depth"
  );
}

export function settingsLimitFolderDepthAccessibilityLabel() {
  return fbs(
    "Limit folder depth to 3 levels",
    "Accessibility label for limit folder depth toggle"
  );
}
