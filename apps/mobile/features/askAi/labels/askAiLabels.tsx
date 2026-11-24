import { fbs } from "fbtee";

export function AskAiTitleLabel() {
  return <fbt desc="Ask AI overlay title">Ask AI</fbt>;
}

export function askAiChatTabAccessibilityLabel() {
  return fbs("Chat", "Ask AI header tab for the conversation");
}

export function askAiNotesTabAccessibilityLabel() {
  return fbs("Notes", "Ask AI header tab for generated notes");
}

export function askAiNotesEmptyLabel() {
  return fbs("No notes yet.", "Empty state for the Ask AI notes tab");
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
  return fbs("Ask anything…", "Placeholder for Ask AI chat input");
}

export function askAiSendAccessibilityLabel() {
  return fbs("Send message", "Accessibility label for Ask AI send button");
}

export function askAiMicAccessibilityLabel() {
  return fbs(
    "Record audio",
    "Accessibility label for Ask AI microphone button"
  );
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

export function askAiLlamaRequiredMessage() {
  return fbs(
    "Download or enable Llama Chat in Settings to use Ask AI.",
    "Message shown when the chat model is missing or disabled"
  );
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
