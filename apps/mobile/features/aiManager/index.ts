export {
  AI_ENGINE_IDS,
  AI_INIT_MODES,
  DEFAULT_AI_INIT_MODES,
  ensureAiInitMode,
  ensureAiInitModes,
  isAiInitMode,
} from "./data/aiInitMode";
export type { AiEngineId, AiInitMode, AiInitModes } from "./data/aiInitMode";
export {
  getAiInitMode,
  getAiInitModes,
  isAiAuto,
  isAiDisabled,
  shouldInitOnLaunch,
} from "./services/aiManager";
export { AiManagerService } from "./services/aiManagerService";
export { useEnsureEmbeddings } from "./hooks/useEnsureEmbeddings";
export { AiInitModePicker } from "./components/aiInitModePicker";
export {
  settingsAiConnectingTitle,
  settingsAiDownloadRequired,
  settingsAiInitializationLabel,
  settingsAiInitModeLabel,
} from "./labels/aiInitModeLabels";
