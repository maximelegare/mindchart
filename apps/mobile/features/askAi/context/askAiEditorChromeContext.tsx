import React from "react";

type AskAiEditorChrome = {
  noteEditorActive: boolean;
  setNoteEditorActive: (active: boolean) => void;
};

const AskAiEditorChromeContext = React.createContext<AskAiEditorChrome>({
  noteEditorActive: false,
  setNoteEditorActive: () => {},
});

export const AskAiEditorChromeProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const [noteEditorActive, setNoteEditorActive] = React.useState(false);
  const value = React.useMemo(
    () => ({ noteEditorActive, setNoteEditorActive }),
    [noteEditorActive]
  );
  return (
    <AskAiEditorChromeContext.Provider value={value}>
      {children}
    </AskAiEditorChromeContext.Provider>
  );
};

export const useAskAiEditorChrome = () =>
  React.useContext(AskAiEditorChromeContext);
