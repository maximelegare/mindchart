import { fbs } from "fbtee";

export function AskAiTitleLabel() {
  return <fbt desc="Ask AI overlay title">Ask AI</fbt>;
}

export function askAiCloseAccessibilityLabel() {
  return fbs("Close Ask AI", "Accessibility label to close the Ask AI overlay");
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

export function askAiPauseRecordingAccessibilityLabel() {
  return fbs(
    "Pause recording",
    "Accessibility label to pause Ask AI audio recording"
  );
}

export function askAiResumeRecordingAccessibilityLabel() {
  return fbs(
    "Resume recording",
    "Accessibility label to resume Ask AI audio recording"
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
    "Replay recording",
    "Accessibility label to replay the Ask AI recording"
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

export function askAiTranscribingLabel() {
  return fbs(
    "Transcribing…",
    "Status shown while Ask AI is transcribing recorded audio"
  );
}

export function askAiOpenNoteAccessibilityLabel(title: string) {
  return fbs(
    ["Open note ", fbs.param("title", title)],
    "Accessibility label for a generated note title in Ask AI chat"
  );
}
