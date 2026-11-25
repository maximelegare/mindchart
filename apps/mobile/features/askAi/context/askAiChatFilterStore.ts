import { create } from "zustand";

export type AskAiKindFilter = "all" | "generated-note" | "saved" | "draft";
export type AskAiDateFilter = "all" | string;

type AskAiChatFilterStore = {
  kindFilter: AskAiKindFilter;
  dateFilter: AskAiDateFilter;
  setKindFilter: (kindFilter: AskAiKindFilter) => void;
  setDateFilter: (dateFilter: AskAiDateFilter) => void;
};

export const useAskAiChatFilterStore = create<AskAiChatFilterStore>((set) => ({
  kindFilter: "all",
  dateFilter: "all",
  setKindFilter: (kindFilter) => set({ kindFilter }),
  setDateFilter: (dateFilter) => set({ dateFilter }),
}));
