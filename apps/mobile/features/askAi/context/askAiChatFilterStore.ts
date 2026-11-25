import { create } from "zustand";
import type { AiChatMessageType } from "@repo/zod-schemas";

export type AskAiTypeFilter = "all" | AiChatMessageType;
export type AskAiDateFilter = "all" | string;

type AskAiChatFilterStore = {
  typeFilter: AskAiTypeFilter;
  dateFilter: AskAiDateFilter;
  setTypeFilter: (typeFilter: AskAiTypeFilter) => void;
  setDateFilter: (dateFilter: AskAiDateFilter) => void;
};

export const useAskAiChatFilterStore = create<AskAiChatFilterStore>((set) => ({
  typeFilter: "all",
  dateFilter: "all",
  setTypeFilter: (typeFilter) => set({ typeFilter }),
  setDateFilter: (dateFilter) => set({ dateFilter }),
}));
