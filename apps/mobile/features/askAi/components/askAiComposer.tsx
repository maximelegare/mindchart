import React, { useState } from "react";
import { Keyboard, Pressable, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useExpoAudioRecorder } from "@/features/notes/noteCreation/features/audio/recorder/hooks/useExpoAudioRecorder";
import { useWhisperService } from "@/features/whisper/services/whisperService";
import {
  askAiInputPlaceholder,
  askAiMicAccessibilityLabel,
  askAiSendAccessibilityLabel,
  askAiStopRecordingAccessibilityLabel,
  askAiTranscribingLabel,
} from "../labels/askAiLabels";
import type { AskAiSendOptions } from "../hooks/useAskAiChat";

const ACTION_SIZE = 44;

export const AskAiComposer = ({
  disabled,
  onSend,
}: {
  disabled: boolean;
  onSend: (text: string, options?: AskAiSendOptions) => Promise<void> | void;
}) => {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const canUseWhisper = useCanUseAiEngine("whisper");
  const { startRecording, stopRecording, isRecording, isRecorderBusy } =
    useExpoAudioRecorder();
  const { transcribeLocal } = useWhisperService();

  const hasText = value.trim().length > 0;
  const canSend = hasText && !disabled && !isRecording && !isTranscribing;
  const showSend = canSend;
  const micDisabled =
    disabled || isTranscribing || isRecorderBusy || !canUseWhisper;
  const actionColor =
    colorScheme === "dark"
      ? hsl("primary", colorScheme)
      : hsl("secondary", colorScheme);
  const inputColor = hsl("muted", colorScheme);
  const borderColor = hsl("border", colorScheme);

  const handleSend = async () => {
    const text = value.trim();
    if (!text || disabled) return;
    setValue("");
    Keyboard.dismiss();
    await onSend(text);
  };

  const handleMic = async () => {
    if (micDisabled && !isRecording) return;
    if (isRecording) {
      const uri = await stopRecording();
      if (!uri) return;
      setIsTranscribing(true);
      try {
        const transcript = await transcribeLocal(uri);
        const text = transcript.trim();
        if (text) await onSend(text, { fromVoice: true });
      } catch (error) {
        console.error("Ask AI transcription failed:", error);
      } finally {
        setIsTranscribing(false);
      }
      return;
    }
    await startRecording();
  };

  return (
    <View
      className="px-3 pt-2"
      style={{
        borderTopWidth: 1,
        borderTopColor: borderColor,
        paddingBottom: Math.max(insets.bottom, 8),
      }}
    >
      {isTranscribing ? (
        <Typography variant="muted" className="mb-2 px-1">
          {askAiTranscribingLabel()}
        </Typography>
      ) : null}
      <View className="flex-row items-end gap-2">
        <View
          className="flex-1 min-w-0 rounded-2xl px-3 py-1"
          style={{ backgroundColor: inputColor }}
        >
          <TextInput
            value={value}
            onChangeText={setValue}
            placeholder={askAiInputPlaceholder()}
            placeholderTextColor={hsl("muted-foreground", colorScheme)}
            editable={!disabled && !isRecording && !isTranscribing}
            multiline
            onSubmitEditing={() => {
              void handleSend();
            }}
            style={{
              maxHeight: 120,
              minHeight: 40,
              color: hsl("foreground", colorScheme),
              paddingVertical: 8,
              fontSize: 16,
            }}
          />
        </View>
        {showSend ? (
          <Pressable
            onPress={() => {
              void handleSend();
            }}
            accessibilityRole="button"
            accessibilityLabel={askAiSendAccessibilityLabel()}
            className="items-center justify-center rounded-full"
            style={{
              width: ACTION_SIZE,
              height: ACTION_SIZE,
              backgroundColor: actionColor,
            }}
          >
            <Icon
              name="arrow-up-from-line"
              size={18}
              color="primary-foreground"
            />
          </Pressable>
        ) : (
          <Pressable
            onPress={() => {
              void handleMic();
            }}
            disabled={micDisabled && !isRecording}
            accessibilityRole="button"
            accessibilityLabel={
              isRecording
                ? askAiStopRecordingAccessibilityLabel()
                : askAiMicAccessibilityLabel()
            }
            className="items-center justify-center rounded-full"
            style={{
              width: ACTION_SIZE,
              height: ACTION_SIZE,
              backgroundColor: actionColor,
              opacity: micDisabled && !isRecording ? 0.45 : 1,
            }}
          >
            <Icon
              name={isRecording ? "square" : "mic"}
              size={18}
              color="primary-foreground"
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};
