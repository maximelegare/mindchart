import { create } from "zustand";

type AskAiTabIndicatorStore = {
  busy: boolean;
  unread: boolean;
  setBusy: (busy: boolean) => void;
  setUnread: (unread: boolean) => void;
};

export const useAskAiTabIndicatorStore = create<AskAiTabIndicatorStore>(
  (set) => ({
    busy: false,
    unread: false,
    setBusy: (busy) =>
      set((state) => ({
        busy,
        unread: state.busy && !busy ? true : state.unread,
      })),
    setUnread: (unread) => set({ unread }),
  })
);
