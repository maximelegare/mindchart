import { hsl } from "@/utils/hsl";
import type { AiInitMode } from "../data/aiInitMode";
import {
  settingsAiDownloadRequired,
  settingsAiInitModeLabel,
} from "../labels/aiInitModeLabels";

export type AiEngineStatusTone = "success" | "warning";

export function hasDownloadedEngineModel(
  downloadedModels: Record<string, unknown>,
  engineKeys: readonly string[]
) {
  return engineKeys.some((key) => Boolean(downloadedModels[key]));
}

export function settingsAiEngineRowStatus(
  downloaded: boolean,
  mode: AiInitMode
): {
  status: ReturnType<typeof settingsAiInitModeLabel>;
  statusTone: AiEngineStatusTone;
} {
  if (!downloaded) {
    return {
      status: settingsAiDownloadRequired(),
      statusTone: "warning",
    };
  }
  return {
    status: settingsAiInitModeLabel(mode),
    statusTone: mode === "disabled" ? "warning" : "success",
  };
}

export function settingsAiEngineStatusColor(
  tone: AiEngineStatusTone,
  colorScheme: "light" | "dark"
) {
  return tone === "warning"
    ? hsl("foreground-errors", colorScheme)
    : hsl("primary", colorScheme);
}

export function settingsAiInitModeColor(
  mode: AiInitMode,
  colorScheme: "light" | "dark"
) {
  return settingsAiEngineStatusColor(
    mode === "disabled" ? "warning" : "success",
    colorScheme
  );
}
