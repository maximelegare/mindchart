import { create } from "zustand";

type AppSidebarStore = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

export const useAppSidebarStore = create<AppSidebarStore>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
}));
