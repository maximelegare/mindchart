import React from "react";
import { View } from "react-native";
import { KeyboardAvoidingView } from "react-native-keyboard-controller";
import { useRouter } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { X } from "@/lib/icons/Times";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useAskAiChat } from "../hooks/useAskAiChat";
import { AskAiComposer } from "./askAiComposer";
import { AskAiMessageList } from "./askAiMessageList";
import {
  AskAiTitleLabel,
  askAiCloseAccessibilityLabel,
  askAiLlamaRequiredMessage,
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

export const AskAiPanel = ({ onClose }: { onClose: () => void }) => {
  const insets = useSafeAreaInsets();
  const { colorScheme } = useColorScheme();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { messages, draftAssistant, status, isBusy, send } = useAskAiChat();

  return (
    <View
      className="flex-1 min-h-0"
      style={{
        paddingTop: Math.max(insets.top, 8),
      }}
    >
      <View
        className="flex-row items-center gap-2 px-2 pb-2"
        style={{
          borderBottomWidth: 1,
          borderBottomColor: hsl("border", colorScheme),
        }}
      >
        <Icon name="sparkles" size={18} color="foreground" />
        <Typography variant="h4" className="flex-1 text-foreground">
          <AskAiTitleLabel />
        </Typography>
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
      ) : (
        <AskAiRequired onClose={onClose} />
      )}
    </View>
  );
};
