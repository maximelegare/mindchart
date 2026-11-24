import { useEffect, useState } from "react";
import { View } from "react-native";
import { PageContainer } from "@/components/layout/page/pageContainer";
import { MoreOptionsMenuProps } from "@/components/layout/header/moreOptions/moreOptionsMenu";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";
import {
  AskAiPanel,
  AskAiViewToggle,
} from "@/features/askAi/components/askAiPanel";
import type { AskAiTab } from "@/features/askAi/components/askAiViewPager";
import { useAskAiRecording } from "@/features/askAi/context/askAiRecordingContext";

export const AskAiPage = () => {
  const [tab, setTab] = useState<AskAiTab>("chat");
  const [open, setOpen] = useState(false);
  const { sendNonce } = useAskAiRecording();

  useEffect(() => {
    if (sendNonce === 0) return;
    setTab("chat");
  }, [sendNonce]);

  const moreOptionsMenuLinks: MoreOptionsMenuProps["links"] = [
    { label: settingsPageTitleString(), icon: "settings", href: "/settings" },
  ];

  return (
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
        <AskAiPanel tab={tab} onTabChange={setTab} />
      </View>
    </PageContainer>
  );
};
