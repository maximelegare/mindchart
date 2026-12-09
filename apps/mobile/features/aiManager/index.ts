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
export { runWithAi } from "./services/aiEngineRegistry";
export { useRunWithAi } from "./hooks/useRunWithAi";
export { useCanUseAiEngine } from "./hooks/useCanUseAiEngine";
export type { AiEngineHandle, AiInitState } from "./data/aiEngineSession";
export type { RunWithAiOptions } from "./services/runWithAiEngine";
export { AiInitModePicker } from "./components/aiInitModePicker";
export {
  settingsAiConnectingTitle,
  settingsAiDownloadRequired,
  settingsAiInitializationLabel,
  settingsAiInitModeLabel,
  settingsAiSetupRequired,
} from "./labels/aiInitModeLabels";
export {
  hasDownloadedEngineModel,
  settingsAiEngineRowStatus,
  settingsAiEngineStatusColor,
  settingsAiInitModeColor,
} from "./utils/aiEngineStatus";
export type { AiEngineStatusTone } from "./utils/aiEngineStatus";
