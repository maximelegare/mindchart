import React, { createContext, useContext, useRef } from "react";
import { createStore, useStore, type StoreApi } from "zustand";

type NoteCreationState = {
  /** Incremented to ask the floating creation modal to collapse. */
  fabCloseNonce: number;
  requestFabClose: () => void;
};

export const createNoteCreationStore = () =>
  createStore<NoteCreationState>((set) => ({
    fabCloseNonce: 0,
    requestFabClose: () =>
      set((state) => ({ fabCloseNonce: state.fabCloseNonce + 1 })),
  }));

type NoteCreationStore = StoreApi<NoteCreationState>;

const NoteCreationContext = createContext<NoteCreationStore | null>(null);

export const NoteCreationProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const storeRef = useRef<NoteCreationStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = createNoteCreationStore();
  }

  return (
    <NoteCreationContext.Provider value={storeRef.current}>
      {children}
    </NoteCreationContext.Provider>
  );
};

export const useNoteCreationStore = <T,>(
  selector: (state: NoteCreationState) => T
): T => {
  const store = useContext(NoteCreationContext);
  if (!store) {
    throw new Error(
      "useNoteCreationStore must be used within NoteCreationProvider"
    );
  }
  return useStore(store, selector);
};
