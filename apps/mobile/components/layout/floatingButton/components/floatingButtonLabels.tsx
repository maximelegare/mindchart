import { fbs } from "fbtee";

export function FloatingMenuAiGeneratedLabel() {
  return <fbt desc="Floating create menu: Ask AI">Ask AI</fbt>;
}

export function floatingMenuDismissAccessibilityLabel() {
  return fbs(
    "Dismiss create menu",
    "Accessibility label to dismiss floating create menu"
  );
}

export function floatingMenuCreateAccessibilityLabel() {
  return fbs(
    "Create",
    "Accessibility label for floating create button when closed"
  );
}

export function floatingMenuCloseAccessibilityLabel() {
  return fbs(
    "Close create menu",
    "Accessibility label for floating create button when open"
  );
}

export function floatingMenuNewNoteAccessibilityLabel() {
  return fbs(
    "New note",
    "Accessibility label for floating menu new note action"
  );
}

export function floatingMenuNewFolderAccessibilityLabel() {
  return fbs(
    "New folder",
    "Accessibility label for floating menu new folder action"
  );
}

export function floatingMenuNewAreaAccessibilityLabel() {
  return fbs(
    "New Area",
    "Accessibility label for floating menu new area action"
  );
}

export function floatingMenuAiGeneratedAccessibilityLabel() {
  return fbs("Ask AI", "Accessibility label for floating menu Ask AI action");
}
