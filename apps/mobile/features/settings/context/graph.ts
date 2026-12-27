import { mmkv } from "@/context/bridge/zustand_mmkv";
import { create } from "zustand";
import { persist } from "zustand/middleware";

export type UserGraphSettingsPreferences = {
  limitFolderDepth: boolean;
  setLimitFolderDepth: (limitFolderDepth: boolean) => void;
};

export const useGraphSettingsPreferences =
  create<UserGraphSettingsPreferences>()(
    persist(
      (set) => ({
        limitFolderDepth: true,
        setLimitFolderDepth: (limitFolderDepth: boolean) =>
          set({ limitFolderDepth }),
      }),
      {
        ...mmkv("graph-settings"),
        partialize: (state) => ({
          limitFolderDepth: state.limitFolderDepth,
        }),
        merge: (persistedState, currentState) => {
          const persisted = (persistedState ??
            {}) as Partial<UserGraphSettingsPreferences>;
          return {
            ...currentState,
            ...persisted,
          };
        },
      }
    )
  );
