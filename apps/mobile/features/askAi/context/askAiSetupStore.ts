import { create } from "zustand";
import type { View } from "react-native";

type AskAiSetupStore = {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  targetNode: View | null;
  setTargetNode: (node: View | null) => void;
  unsolvedHighlight: boolean;
  setUnsolvedHighlight: (unsolvedHighlight: boolean) => void;
  flareNonce: number;
  triggerFlare: () => void;
};

export const useAskAiSetupStore = create<AskAiSetupStore>((set) => ({
  expanded: false,
  setExpanded: (expanded) => set({ expanded }),
  targetNode: null,
  setTargetNode: (targetNode) => set({ targetNode }),
  unsolvedHighlight: false,
  setUnsolvedHighlight: (unsolvedHighlight) => set({ unsolvedHighlight }),
  flareNonce: 0,
  triggerFlare: () => set((state) => ({ flareNonce: state.flareNonce + 1 })),
}));
