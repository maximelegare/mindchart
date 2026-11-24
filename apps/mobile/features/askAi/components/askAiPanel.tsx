import React, { useMemo } from "react";
import { View } from "react-native";
import { useReanimatedKeyboardAnimation } from "react-native-keyboard-controller";
import Animated, {
  interpolate,
  useAnimatedStyle,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { cn } from "@/lib/cn";
import { useCanUseAiEngine } from "@/features/aiManager";
import { AskAiMessageList } from "./askAiMessageList";
import { parseAskAiGeneratedNote } from "../utils/parseAskAiGeneratedNote";
import type { AskAiChat } from "../hooks/useAskAiChat";
import { ASK_AI_COMPOSER_REST_HEIGHT } from "./askAiComposer";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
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
  chat,
}: {
  tab: AskAiTab;
  onTabChange: (tab: AskAiTab) => void;
  chat: AskAiChat;
}) => {
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status } = chat;
  const { noteEditorActive } = useAskAiEditorChrome();
  const { height: keyboardHeight, progress } = useReanimatedKeyboardAnimation();
  // `height` is negative while the keyboard is open (KeyboardStickyView uses
  // `height + offset`). Treating it as a positive padding kept the thread still.
  const conversationStyle = useAnimatedStyle(() => {
    if (noteEditorActive.value > 0) {
      return { transform: [{ translateY: 0 }] };
    }
    const offset = interpolate(
      progress.value,
      [0, 1],
      [0, LAYOUT_SIZES.TAB_BAR_HEIGHT + LAYOUT_SIZES.TAB_TOP_RADIUS]
    );
    return {
      transform: [{ translateY: keyboardHeight.value + offset }],
    };
  });
  const noteIds = useMemo(() => {
    const ids: string[] = [];
    const seen = new Set<string>();
    for (let index = messages.length - 1; index >= 0; index -= 1) {
      const message = messages[index];
      const generated = message ? parseAskAiGeneratedNote(message) : null;
      const noteId = generated?.note.id ?? message?.noteId;
      if (!noteId || seen.has(noteId)) continue;
      seen.add(noteId);
      ids.push(noteId);
    }
    return ids;
  }, [messages]);

  if (!canUseLlamaChat) {
    return <AskAiRequired />;
  }

  return (
    <Animated.View
      className="min-h-0 flex-1"
      style={[{ marginBottom: ASK_AI_COMPOSER_REST_HEIGHT }, conversationStyle]}
    >
      <AskAiViewPager
        view={tab}
        onChange={onTabChange}
        chat={
          <AskAiMessageList
            messages={messages}
            draftAssistant={draftAssistant}
            status={status}
          />
        }
        notes={
          <AskAiNotesList
            noteIds={noteIds}
            active={tab === "notes"}
            isCreating={status === "creating_note"}
          />
        }
      />
    </Animated.View>
  );
};
