import { create } from "zustand";
import type { AskAiCommand } from "../data/askAiCommands";

type AskAiComposerPrefillStore = {
  nonce: number;
  text: string;
  command: AskAiCommand | null;
  prefill: (next: { text: string; command?: AskAiCommand | null }) => void;
};

export const useAskAiComposerPrefillStore = create<AskAiComposerPrefillStore>(
  (set) => ({
    nonce: 0,
    text: "",
    command: null,
    prefill: ({ text, command = null }) =>
      set((state) => ({
        nonce: state.nonce + 1,
        text,
        command,
      })),
  })
);
