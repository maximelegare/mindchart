import { fbs } from "fbtee";

export function AskAiTitleLabel() {
  return <fbt desc="Ask AI overlay title">Ask AI</fbt>;
}

export function askAiClearChatLabel() {
  return fbs("Clear Chat", "Ask AI header action to delete the conversation");
}

export function askAiCloseAccessibilityLabel() {
  return fbs("Close Ask AI", "Accessibility label to close the Ask AI overlay");
}

export function askAiExpandAccessibilityLabel() {
  return fbs(
    "Expand Ask AI",
    "Accessibility label to expand the minimized Ask AI recorder"
  );
}

export function askAiInputPlaceholder() {
  return fbs(
    "Create, Retrieve, / for tools",
    "Placeholder for Ask AI chat input, including the slash shortcut for tools"
  );
}

export function askAiSelectToolPlaceholder() {
  return fbs(
    "Select a tool first…",
    "Ask AI input placeholder when the function model is not downloaded"
  );
}

export function askAiSendAccessibilityLabel() {
  return fbs("Send message", "Accessibility label for Ask AI send button");
}

export function askAiStopAccessibilityLabel() {
  return fbs("Stop generating", "Accessibility label for Ask AI stop button");
}

export function askAiMicAccessibilityLabel() {
  return fbs(
    "Record audio",
    "Accessibility label for Ask AI microphone button"
  );
}

export function askAiShowToolsAccessibilityLabel() {
  return fbs("Show tools", "Accessibility label to show Ask AI composer tools");
}

export function askAiHideToolsAccessibilityLabel() {
  return fbs("Hide tools", "Accessibility label to hide Ask AI composer tools");
}

export function askAiStopRecordingAccessibilityLabel() {
  return fbs(
    "Stop recording",
    "Accessibility label to stop Ask AI audio recording"
  );
}

export function askAiQuitRecordingAccessibilityLabel() {
  return fbs(
    "Quit recording",
    "Accessibility label to close the Ask AI recording overlay"
  );
}

export function askAiRestartRecordingLabel() {
  return fbs(
    "Restart",
    "Label next to the redo icon to restart Ask AI recording"
  );
}

export function askAiRestartRecordingAccessibilityLabel() {
  return fbs(
    "Restart recording",
    "Accessibility label to restart Ask AI audio recording"
  );
}

export function askAiPlayRecordingAccessibilityLabel() {
  return fbs(
    "Play recording",
    "Accessibility label to play the Ask AI recording"
  );
}

export function askAiStopPlaybackAccessibilityLabel() {
  return fbs(
    "Stop playback",
    "Accessibility label to stop Ask AI recording playback"
  );
}

export function askAiSetupMinimizeAccessibilityLabel() {
  return fbs(
    "Minimize setup",
    "Accessibility label to minimize the Ask AI setup card"
  );
}

export function askAiSetupCloseLabel() {
  return fbs("Close", "Ask AI setup card: close button");
}

export function askAiSetupStatusDotAccessibilityLabel() {
  return fbs(
    "AI setup status",
    "Accessibility label for the Ask AI setup status dot"
  );
}

export function askAiSetupRequiredMessage() {
  return fbs(
    "Some actions have to be taken to use the Ask AI feature.",
    "Ask AI setup card: actions are required before chat is available"
  );
}

export function askAiSetupRequiredLabel() {
  return fbs(
    "**Required for Ask-AI**",
    "Ask AI setup: Llama Chat is required to use the feature"
  );
}

export function askAiSetupHighlyRecommendedLabel() {
  return fbs(
    "Highly recommended",
    "Ask AI setup: decision and embeddings are highly recommended"
  );
}

export function askAiSetupOptionalLabel() {
  return fbs("Optional", "Ask AI setup: tools and whisper are optional");
}

export function askAiSetupChatLabel() {
  return fbs("Llama Chat", "Ask AI setup row: llama chat engine");
}

export function askAiSetupDecisionLabel() {
  return fbs("Decision", "Ask AI setup row: decision engine");
}

export function askAiSetupEmbeddingsLabel() {
  return fbs("Embeddings", "Ask AI setup row: embeddings engine");
}

export function askAiSetupToolsLabel() {
  return fbs("Tools", "Ask AI setup row: tools dispatcher");
}

export function askAiSetupWhisperLabel() {
  return fbs("Whisper", "Ask AI setup row: whisper engine");
}

export function askAiCreatingNoteLabel() {
  return fbs(
    "Creating note…",
    "Status shown while Ask AI create_note tool is running"
  );
}

export function askAiThinkingLabel() {
  return fbs("Thinking…", "Status shown while Ask AI is generating a reply");
}

export function askAiFilterTypeSheetTitle() {
  return fbs("Type", "Ask AI filter sheet title for message type");
}

export function askAiFilterDateSheetTitle() {
  return fbs("Date", "Ask AI filter sheet title for date");
}

export function askAiFilterTypeAllLabel() {
  return fbs("All messages", "Ask AI filter: show all chat items");
}

export function askAiFilterTypeNoteLabel() {
  return fbs("Notes", "Ask AI filter: generated notes only");
}

export function askAiFilterTypeSavedLabel() {
  return fbs("Saved", "Ask AI filter: notes that were saved");
}

export function askAiFilterTypeDraftLabel() {
  return fbs("Drafts", "Ask AI filter: notes still in draft");
}

export function askAiFilterDateAllLabel() {
  return fbs("All dates", "Ask AI filter: no date filter");
}

export function askAiOpenNoteAccessibilityLabel(title: string) {
  return fbs(
    ["Open note ", fbs.param("title", title)],
    "Accessibility label for a generated note title in Ask AI chat"
  );
}

export function askAiEditNoteAccessibilityLabel() {
  return fbs(
    "Edit note",
    "Accessibility label for the edit button on an Ask AI generated note"
  );
}

export function askAiGeneratedNoteKindLabel() {
  return fbs(
    "Generated Note",
    "Kind label beside the note icon on an Ask AI generated note"
  );
}

export function askAiSaveNoteLabel() {
  return fbs("Save", "Ask AI generated note save button");
}

export function askAiSaveNoteMissingAlertTitle() {
  return fbs(
    "Can't save yet",
    "Alert title when an Ask AI note draft is missing required fields"
  );
}

export function askAiSaveNoteMissingAlertMessage(missing: string) {
  return fbs(
    ["Please add ", fbs.param("missing", missing), " before saving."],
    "Alert message when an Ask AI note draft is missing required fields"
  );
}

export function askAiToolsSectionLabel() {
  return fbs("Tools", "Ask AI composer tools section heading");
}

export function askAiChatModelSheetTitle() {
  return fbs("AI models", "Ask AI bottom sheet title for AI models");
}

export function askAiChatModelsSectionLabel() {
  return fbs("Chat models", "Ask AI models sheet: chat models heading");
}

export function askAiChatModelsSettingsAccessibilityLabel() {
  return fbs(
    "Chat model settings",
    "Accessibility label to open chat model settings from the Ask AI models sheet"
  );
}

export function askAiChatModelSelectAccessibilityLabel(modelName: string) {
  return fbs(
    ["Chat model: ", fbs.param("modelName", modelName)],
    "Accessibility label for the Ask AI chat model selector"
  );
}

export function askAiChatModelSetupRequiredLabel() {
  return fbs(
    "Setup required",
    "Ask AI composer model chip when Llama Chat is not ready"
  );
}

export function askAiOtherModelsSectionLabel() {
  return fbs("Other models", "Ask AI chat model sheet: other engines heading");
}

export function askAiOtherModelDecisionLabel() {
  return fbs("Decision", "Ask AI other models row: decision engine");
}

export function askAiOtherModelToolsDispatcherLabel() {
  return fbs(
    "Tools dispatcher",
    "Ask AI other models row: function / tools dispatcher"
  );
}

export function askAiOtherModelSpeechToTextLabel() {
  return fbs("Speech-to-text", "Ask AI other models row: whisper engine");
}

export function askAiOtherModelEmbeddingsLabel() {
  return fbs("Embeddings", "Ask AI other models row: embeddings engine");
}

export function askAiCommandRetrieveLabel() {
  return fbs("/retrieve_content", "Ask AI keyboard chip to search saved notes");
}

export function askAiCommandCreateNoteLabel() {
  return fbs("/create_note", "Ask AI keyboard chip to create a note");
}

export function askAiCommandRetrieveDescription() {
  return fbs(
    "Search your notes for related content",
    "Ask AI slash menu description for retrieve content"
  );
}

export function askAiCommandCreateNoteDescription() {
  return fbs(
    "Draft a new note from this message",
    "Ask AI slash menu description for create note"
  );
}

export function askAiTranscribingPlaceholder() {
  return fbs(
    "Transcribing…",
    "Placeholder shown while Ask AI transcribes a voice recording"
  );
}

export function askAiCommandRetrievePlaceholder() {
  return fbs(
    "What should I look for…",
    "Ask AI input placeholder after choosing retrieve content"
  );
}

export function askAiCommandCreateNotePlaceholder() {
  return fbs(
    "What should I write down…",
    "Ask AI input placeholder after choosing create note"
  );
}

export function askAiRetrieveEmptyLabel() {
  return fbs(
    "No matching notes or folders.",
    "Ask AI retrieve_notes tool returned no matches"
  );
}

export function askAiRetrieveResultsKindLabel() {
  return fbs(
    "Notes",
    "Kind label on Ask AI retrieve results for matching notes"
  );
}

export function askAiRetrieveFoldersKindLabel() {
  return fbs(
    "Folders",
    "Kind label on Ask AI retrieve results for matching folders"
  );
}

export function askAiOpenNoteFooterLabel() {
  return fbs("Open note", "Link at the bottom of an Ask AI retrieve note card");
}

export function askAiRetrieveIntroLabel() {
  return fbs(
    "Here's all I could find:",
    "Intro above Ask AI retrieve_notes results"
  );
}

export function askAiSuggestionRetrieveReadingLabel() {
  return fbs(
    "Get me the content related to reading",
    "Ask AI empty-state suggestion to retrieve reading notes"
  );
}

export function askAiSuggestionCreateNoteLabel() {
  return fbs(
    "Create a note with this content:…",
    "Ask AI empty-state suggestion to start a create-note prompt"
  );
}

export function askAiSuggestionWeatherMontrealLabel() {
  return fbs(
    "What is the weather in Montreal",
    "Ask AI empty-state suggestion to ask about Montreal weather"
  );
}

export function askAiSuggestionGiftIdeasLabel() {
  return fbs(
    "Give me a list of gifts ideas for my girlfriend",
    "Ask AI empty-state suggestion to ask for gift ideas"
  );
}
