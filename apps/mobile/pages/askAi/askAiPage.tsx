import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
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
import { useCanUseAiEngine } from "@/features/aiManager";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";

const AskAiPageContent = () => {
  const chat = useAskAiChat();
  const { hasCheckedLocalModels } = useLlamaChat();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const chatReady = hasCheckedLocalModels && canUseLlamaChat;
  const initializedRef = useRef(false);
  const expanded = useAskAiSetupStore((state) => state.expanded);
  const setExpanded = useAskAiSetupStore((state) => state.setExpanded);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const { openModal, closeModal } = useModal();
  const canClearChat = chat.messages.length > 0 && !chat.isBusy;

  useEffect(() => {
    if (!hasCheckedLocalModels) return;
    if (!initializedRef.current) {
      initializedRef.current = true;
      setExpanded(!chatReady);
      setOverlayOpen(!chatReady);
      return;
    }
    if (expanded) setOverlayOpen(true);
  }, [chatReady, expanded, hasCheckedLocalModels, setExpanded]);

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
