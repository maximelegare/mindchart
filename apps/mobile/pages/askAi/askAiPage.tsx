import { useState } from "react";
import { View } from "react-native";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { MoreOptionsMenuProps } from "@/components/layout/header/moreOptions/moreOptionsMenu";
import { useModal } from "@/components/ui/modal/modal";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";
import { AskAiPanel } from "@/features/askAi/components/askAiPanel";
import { AskAiComposer } from "@/features/askAi/components/askAiComposer";
import { AskAiFilterBar } from "@/features/askAi/components/askAiFilterBar";
import { SearchFeature } from "@/features/search/views";
import { AskAiEditorChromeProvider } from "@/features/askAi/context/askAiEditorChromeContext";
import { useAskAiChat } from "@/features/askAi/hooks/useAskAiChat";
import { useCanUseAiEngine } from "@/features/aiManager";

const AskAiPageContent = () => {
  const [open, setOpen] = useState(false);
  const chat = useAskAiChat();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { openModal, closeModal } = useModal();
  const canClearChat = chat.messages.length > 0 && !chat.isBusy;

  const moreOptionsMenuLinks: MoreOptionsMenuProps["links"] = [
    { label: settingsPageTitleString(), icon: "settings", href: "/settings" },
  ];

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
        showLogo={true}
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
        moreOptionsMenu={{
          links: moreOptionsMenuLinks,
          state: { open, setOpen },
        }}
      >
        <View className="min-h-0 flex-1">
          <AskAiPanel chat={chat} />
        </View>
      </PageContainer>
      {canUseLlamaChat ? (
        <AskAiComposer disabled={chat.isBusy} onSend={chat.send} />
      ) : null}
    </View>
  );
};

export const AskAiPage = () => (
  <AskAiEditorChromeProvider>
    <AskAiPageContent />
  </AskAiEditorChromeProvider>
);
