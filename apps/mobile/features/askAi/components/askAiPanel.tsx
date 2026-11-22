import React, { useMemo, useState } from "react";
import { View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { X } from "@/lib/icons/Times";
import { cn } from "@/lib/cn";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useAskAiChat } from "../hooks/useAskAiChat";
import { AskAiComposer } from "./askAiComposer";
import { AskAiMessageList, isAskAiNoteMessage } from "./askAiMessageList";
import { AskAiNotesList } from "./askAiNotesList";
import { AskAiViewPager, type AskAiTab } from "./askAiViewPager";
import {
  AskAiTitleLabel,
  askAiChatTabAccessibilityLabel,
  askAiCloseAccessibilityLabel,
  askAiLlamaRequiredMessage,
  askAiNotesTabAccessibilityLabel,
} from "../labels/askAiLabels";

const AskAiRequired = ({ onClose }: { onClose: () => void }) => {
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
          onClose();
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

const AskAiViewToggle = ({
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

export const AskAiPanel = ({ onClose }: { onClose: () => void }) => {
  const insets = useSafeAreaInsets();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status, isBusy, send } = useAskAiChat();
  const [tab, setTab] = useState<AskAiTab>("chat");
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

  return (
    <View
      className="flex-1 min-h-0"
      style={{
        paddingTop: Math.max(insets.top, 8),
      }}
    >
      <View className="flex-row items-center gap-2 px-2 pb-2">
        <Icon name="sparkles" size={18} color="foreground" />
        <Typography variant="h4" className="min-w-0 flex-1 text-foreground">
          <AskAiTitleLabel />
        </Typography>
        <AskAiViewToggle view={tab} onChange={setTab} />
        <Button
          variant="ghost"
          size="icon"
          onPress={onClose}
          accessibilityLabel={askAiCloseAccessibilityLabel()}
        >
          <X className="text-foreground" size={22} />
        </Button>
      </View>

      {canUseLlamaChat ? (
        <AskAiViewPager
          view={tab}
          onChange={setTab}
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
      ) : (
        <AskAiRequired onClose={onClose} />
      )}
    </View>
  );
};
