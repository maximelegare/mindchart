import React, { useMemo } from "react";
import { View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useRouter } from "expo-router";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useAskAiChat } from "../hooks/useAskAiChat";
import { AskAiComposer } from "./askAiComposer";
import { AskAiMessageList, isAskAiNoteMessage } from "./askAiMessageList";
import { AskAiNotesList } from "./askAiNotesList";
import { AskAiViewPager, type AskAiTab } from "./askAiViewPager";
import {
  askAiChatTabAccessibilityLabel,
  askAiLlamaRequiredMessage,
  askAiNotesTabAccessibilityLabel,
} from "../labels/askAiLabels";

const AskAiRequired = () => {
  const router = useRouter();

  return (
    <View className="flex-1 items-center justify-center gap-4 px-6">
      <Typography className="text-center text-foreground">
        {askAiLlamaRequiredMessage()}
      </Typography>
      <Button
        variant="outline"
        size="sm"
        onPress={() => {
          router.push("/settings");
        }}
      >
        <Typography className="font-semibold text-foreground">
          Go to Settings
        </Typography>
      </Button>
    </View>
  );
};

export const AskAiViewToggle = ({
  view,
  onChange,
}: {
  view: AskAiTab;
  onChange: (view: AskAiTab) => void;
}) => (
  <View className="flex-row items-center">
    <Button
      variant="ghost"
      size="icon"
      className={cn("h-9 w-9 p-0", view === "chat" && "bg-muted")}
      onPress={() => onChange("chat")}
      accessibilityRole="button"
      accessibilityState={{ selected: view === "chat" }}
      accessibilityLabel={askAiChatTabAccessibilityLabel()}
    >
      <Icon
        name="message-circle-text"
        color={view === "chat" ? "foreground" : "muted-foreground"}
        size={18}
      />
    </Button>
    <Button
      variant="ghost"
      size="icon"
      className={cn("h-9 w-9 p-0", view === "notes" && "bg-muted")}
      onPress={() => onChange("notes")}
      accessibilityRole="button"
      accessibilityState={{ selected: view === "notes" }}
      accessibilityLabel={askAiNotesTabAccessibilityLabel()}
    >
      <Icon
        name="notebook-text"
        color={view === "notes" ? "foreground" : "muted-foreground"}
        size={18}
      />
    </Button>
  </View>
);

export const AskAiPanel = ({
  tab,
  onTabChange,
}: {
  tab: AskAiTab;
  onTabChange: (tab: AskAiTab) => void;
}) => {
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status, isBusy, send } = useAskAiChat();
  const noteIds = useMemo(() => {
    const ids: string[] = [];
    const seen = new Set<string>();
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const noteId = messages[index]?.noteId;
      if (!noteId || seen.has(noteId) || !isAskAiNoteMessage(messages[index])) {
        continue;
      }
      seen.add(noteId);
      ids.push(noteId);
    }
    return ids;
  }, [messages]);

  if (!canUseLlamaChat) {
    return <AskAiRequired />;
  }

  return (
    <AskAiViewPager
      view={tab}
      onChange={onTabChange}
      chat={
        <KeyboardAvoidingView
          behavior="padding"
          style={{ flex: 1, overflow: "visible" }}
        >
          <View className="min-h-0 flex-1" style={{ overflow: "visible" }}>
            <AskAiMessageList
              messages={messages}
              draftAssistant={draftAssistant}
              status={status}
            />
            <AskAiComposer disabled={isBusy} onSend={send} />
          </View>
        </KeyboardAvoidingView>
      }
      notes={
        <AskAiNotesList
          noteIds={noteIds}
          active={tab === "notes"}
          isCreating={status === "creating_note"}
        />
      }
    />
  );
};
