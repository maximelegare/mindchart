import { useAISettingsPreferences } from "@/features/settings/context/ai";
import {
  type AiEngineId,
  type AiInitMode,
  ensureAiInitModes,
} from "../data/aiInitMode";

export const getAiInitModes = () =>
  ensureAiInitModes(useAISettingsPreferences.getState().aiInitModes);

export const getAiInitMode = (engine: AiEngineId): AiInitMode =>
  getAiInitModes()[engine];

export const isAiDisabled = (engine: AiEngineId) =>
  getAiInitMode(engine) === "disabled";

export const isAiAuto = (engine: AiEngineId) =>
  getAiInitMode(engine) === "auto";

export const shouldInitOnLaunch = (engine: AiEngineId) =>
  getAiInitMode(engine) === "launch";
