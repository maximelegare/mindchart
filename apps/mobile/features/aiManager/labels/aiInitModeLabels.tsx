import { fbs } from "fbtee";
import type { AiEngineId, AiInitMode } from "../data/aiInitMode";

export function settingsAiManagerSectionTitle() {
  return fbs("AI Manager", "Settings section: AI manager");
}

export function settingsAiInitModeLaunch() {
  return fbs("Init on launch", "AI init mode: load at launch");
}

export function settingsAiInitModeAuto() {
  return fbs("Auto", "AI init mode: load when needed");
}

export function settingsAiInitModeDisabled() {
  return fbs("Disabled", "AI init mode: disabled");
}

export function settingsAiInitModeLaunchDescription() {
  return fbs(
    "Load this engine when the app starts.",
    "AI init mode description: launch"
  );
}

export function settingsAiInitModeAutoDescription() {
  return fbs(
    "Load when needed, then unload from RAM.",
    "AI init mode description: auto"
  );
}

export function settingsAiInitModeDisabledDescription() {
  return fbs("Do not use this engine.", "AI init mode description: disabled");
}

export function settingsAiInitModeLabel(mode: AiInitMode) {
  switch (mode) {
    case "launch":
      return settingsAiInitModeLaunch();
    case "auto":
      return settingsAiInitModeAuto();
    case "disabled":
      return settingsAiInitModeDisabled();
  }
}

export function settingsAiInitModeDescription(mode: AiInitMode) {
  switch (mode) {
    case "launch":
      return settingsAiInitModeLaunchDescription();
    case "auto":
      return settingsAiInitModeAutoDescription();
    case "disabled":
      return settingsAiInitModeDisabledDescription();
  }
}

export function settingsAiEngineShortLabel(engine: AiEngineId) {
  switch (engine) {
    case "whisper":
      return fbs("Whisper", "AI manager row: whisper");
    case "llamaChat":
      return fbs("Llama Chat", "AI manager row: llama chat");
    case "llamaDecision":
      return fbs("Decision", "AI manager row: decision");
    case "embeddings":
      return fbs("Embeddings", "AI manager row: embeddings");
  }
}

export function settingsAiInitModeSheetTitle(engine: AiEngineId) {
  switch (engine) {
    case "whisper":
      return fbs("Whisper", "AI init mode sheet title: whisper");
    case "llamaChat":
      return fbs("Llama Chat", "AI init mode sheet title: llama chat");
    case "llamaDecision":
      return fbs("Decision", "AI init mode sheet title: decision");
    case "embeddings":
      return fbs("Embeddings", "AI init mode sheet title: embeddings");
  }
}
