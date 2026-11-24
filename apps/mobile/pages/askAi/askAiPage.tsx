import { useEffect, useState } from "react";
import { View } from "react-native";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { MoreOptionsMenuProps } from "@/components/layout/header/moreOptions/moreOptionsMenu";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";
import {
  AskAiPanel,
  AskAiViewToggle,
} from "@/features/askAi/components/askAiPanel";
import { AskAiComposer } from "@/features/askAi/components/askAiComposer";
import type { AskAiTab } from "@/features/askAi/components/askAiViewPager";
import { useAskAiRecording } from "@/features/askAi/context/askAiRecordingContext";
import {
  AskAiEditorChromeProvider,
  useAskAiEditorChrome,
} from "@/features/askAi/context/askAiEditorChromeContext";
import { useAskAiChat } from "@/features/askAi/hooks/useAskAiChat";
import { useCanUseAiEngine } from "@/features/aiManager";

const AskAiPageContent = () => {
  const [tab, setTab] = useState<AskAiTab>("chat");
  const [open, setOpen] = useState(false);
  const { sendNonce } = useAskAiRecording();
  const chat = useAskAiChat();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { noteEditorActive } = useAskAiEditorChrome();

  useEffect(() => {
    if (sendNonce === 0) return;
    setTab("chat");
  }, [sendNonce]);

  const moreOptionsMenuLinks: MoreOptionsMenuProps["links"] = [
    { label: settingsPageTitleString(), icon: "settings", href: "/settings" },
  ];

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
        buttons={[
          <AskAiViewToggle key="ask-ai-toggle" view={tab} onChange={setTab} />,
        ]}
        moreOptionsMenu={{
          links: moreOptionsMenuLinks,
          state: { open, setOpen },
        }}
      >
        <View className="min-h-0 flex-1">
          <AskAiPanel tab={tab} onTabChange={setTab} chat={chat} />
        </View>
      </PageContainer>
      {canUseLlamaChat && !noteEditorActive ? (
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
