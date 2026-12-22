import { fbs } from "fbtee";

export function SettingsAiSectionTitle() {
  return <fbt desc="Settings section: AI">AI</fbt>;
}

export function settingsAiRowDescription() {
  return fbs("Local AI engines", "Settings row description: AI options");
}

export function settingsAiProvidersLabel() {
  return fbs("AI Providers", "Settings AI row: providers");
}

export function settingsLocalAiPageTitle() {
  return fbs("AI", "AI settings page title");
}

export function SettingsLocalAiGroupTitle() {
  return <fbt desc="Settings group title: local AI">Local AI</fbt>;
}

export function settingsAiWhisperEngineLabel() {
  return fbs("Whisper Engine", "Settings AI row: whisper engine");
}

export function settingsAiLlamaChatEngineLabel() {
  return fbs("Llama Chat Engine", "Settings AI row: llama chat engine");
}

export function settingsAiEmbeddingsEngineLabel() {
  return fbs("Embeddings Engine", "Settings AI row: embeddings engine");
}

export function settingsAiDecisionEngineLabel() {
  return fbs("Decision Engine", "Settings AI row: decision engine");
}

export function settingsAiLlamaFunctionEngineLabel() {
  return fbs("Function Engine", "Settings AI row: function-calling engine");
}

export function settingsAiProviderLocal() {
  return fbs("Local", "AI provider option: local");
}

export function settingsAiProviderLocalDownloadRequired() {
  return fbs(
    "Local — download required",
    "AI model storage: local model that is not downloaded yet"
  );
}

export function settingsAiProviderCloud() {
  return fbs("Cloud", "AI provider option: cloud");
}

export function settingsAiProviderMixed() {
  return fbs("Mixed", "AI providers summary: mixed");
}

export function settingsAiNoModel() {
  return fbs("No model", "AI settings: no model selected");
}

export function settingsAiOptional() {
  return fbs("Optional", "AI engine status: optional");
}

export function SettingsAiProvidersDescription() {
  return (
    <fbt desc="AI providers settings description">
      The AI providers are the locations where the AI models are hosted.
    </fbt>
  );
}

export function SettingsAiProviderWhisperLabel() {
  return <fbt desc="AI provider row: whisper">Whisper</fbt>;
}

export function SettingsAiProviderLlamaChatLabel() {
  return <fbt desc="AI provider row: llama chat">Llama Chat</fbt>;
}

export function SettingsAiProviderEmbeddingsLabel() {
  return <fbt desc="AI provider row: embeddings">Embeddings</fbt>;
}

export function SettingsWhisperEngineDescription() {
  return (
    <fbt desc="Whisper engine settings description">
      AI Engine responsible for the local transcription of speech. Use Tiny for
      English and Base for other languages.
    </fbt>
  );
}

export function SettingsLlamaChatEngineDescription() {
  return (
    <fbt desc="Llama chat engine settings description">
      Local Large Language Model responsible for the summarization of notes.
      Large models require more VRAM and storage but provide better accuracy.
    </fbt>
  );
}

export function SettingsEmbeddingsEngineDescription() {
  return (
    <fbt desc="Embeddings engine settings description">
      Optional on-device embeddings for thought connections in the graph. If it
      is not downloaded or is disabled, notes still save without embeddings.
    </fbt>
  );
}

export function SettingsDecisionEngineDescription() {
  return (
    <fbt desc="Decision engine settings description">
      Optional on-device classifier for thought categories when generating a
      note. If it is not downloaded, MindChart uses keyword NLP instead.
    </fbt>
  );
}

export function SettingsLlamaFunctionEngineDescription() {
  return (
    <fbt desc="Function engine settings description">
      Chooses which Ask AI tool to use. If it is not downloaded, you must pick a
      tool before sending a message.
    </fbt>
  );
}

export function SettingsAiEngineStatusHeading() {
  return <fbt desc="AI engine settings: status heading">Engine Status</fbt>;
}

export function SettingsAiActiveContextLabel() {
  return (
    <fbt desc="AI engine settings: active context label">Active Context</fbt>
  );
}

export function SettingsAiDefaultModelLabel() {
  return <fbt desc="AI engine settings: default model label">Default</fbt>;
}

export function SettingsAiRecommendedModelLabel() {
  return (
    <fbt desc="AI engine settings: recommended model label">Recommended</fbt>
  );
}

export function settingsAiIdleStatus() {
  return fbs("Idle", "AI engine status: idle");
}

export function SettingsAiAvailableModelsHeading() {
  return (
    <fbt desc="AI engine settings: available models heading">
      Available Models
    </fbt>
  );
}

export function settingsAiUnloadFromRam() {
  return fbs("Unload from RAM", "AI engine action: unload from RAM");
}

export function settingsAiModelDelete() {
  return fbs("Delete", "AI model action: delete");
}

export function settingsAiModelLoad() {
  return fbs("Load", "AI model action: load");
}

export function settingsAiModelLoaded() {
  return fbs("Loaded", "AI model action: loaded");
}

export function settingsAiModelDownload() {
  return fbs("Download", "AI model action: download");
}

export function settingsAiModelDownloading() {
  return fbs("Downloading...", "AI model action: downloading");
}

export function settingsAiModelLocalLabel(size: string) {
  return fbs(
    ["Local · ", fbs.param("size", size)],
    "AI model storage label: local"
  );
}

export function settingsAiModelCloudDownloadLabel(size: string) {
  return fbs(
    ["Cloud · ", fbs.param("size", size), " download"],
    "AI model storage label: cloud download"
  );
}
