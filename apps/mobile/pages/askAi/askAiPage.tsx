import { useCallback, useState } from "react";
import { View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { useModal } from "@/components/ui/modal/modal";
import { AskAiPanel } from "@/features/askAi/components/askAiPanel";
import { AskAiComposer } from "@/features/askAi/components/askAiComposer";
import { AskAiFilterBar } from "@/features/askAi/components/askAiFilterBar";
import { AskAiSetupOverlay } from "@/features/askAi/components/askAiSetupOverlay";
import { SearchFeature } from "@/features/search/views";
import { AskAiEditorChromeProvider } from "@/features/askAi/context/askAiEditorChromeContext";
import { useAskAiSetupStore } from "@/features/askAi/context/askAiSetupStore";
import { useAskAiChat } from "@/features/askAi/hooks/useAskAiChat";

const AskAiPageContent = () => {
  const chat = useAskAiChat();
  const setExpanded = useAskAiSetupStore((state) => state.setExpanded);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const { openModal, closeModal } = useModal();
  const canClearChat = chat.messages.length > 0 && !chat.isBusy;

  // Testing: show the setup card every time Ask AI is opened.
  useFocusEffect(
    useCallback(() => {
      setExpanded(true);
      setOverlayOpen(true);
    }, [setExpanded])
  );

  const handleClearChat = () => {
    if (!canClearChat) return;
    openModal({
      modalName: "CLEAR_ASK_AI_CHAT",
      onConfirm: async () => {
        await chat.clear();
        closeModal();
      },
    });
  };

  return (
    <View
      className="flex-1"
      collapsable={false}
      style={{ overflow: "visible" }}
    >
      <PageContainer
        showMenu={true}
        headerVariant="stack"
        noScrollView
        buttons={[<SearchFeature />]}
        optionsHeader={
          <AskAiFilterBar
            messages={chat.messages}
            canClear={canClearChat}
            onClear={handleClearChat}
          />
        }
      >
        <View className="min-h-0 flex-1">
          <AskAiPanel chat={chat} />
        </View>
      </PageContainer>
      <AskAiComposer
        disabled={chat.isBusy}
        onSend={chat.send}
        onStop={chat.stop}
      />
      <AskAiSetupOverlay
        open={overlayOpen}
        onClosed={() => {
          setOverlayOpen(false);
          setExpanded(false);
        }}
      />
    </View>
  );
};

export const AskAiPage = () => (
  <AskAiEditorChromeProvider>
    <AskAiPageContent />
  </AskAiEditorChromeProvider>
);
