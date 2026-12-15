import { create } from "zustand";
import type { View } from "react-native";

type AskAiSetupStore = {
  expanded: boolean;
  setExpanded: (expanded: boolean) => void;
  targetNode: View | null;
  setTargetNode: (node: View | null) => void;
};

export const useAskAiSetupStore = create<AskAiSetupStore>((set) => ({
  expanded: false,
  setExpanded: (expanded) => set({ expanded }),
  targetNode: null,
  setTargetNode: (targetNode) => set({ targetNode }),
}));
