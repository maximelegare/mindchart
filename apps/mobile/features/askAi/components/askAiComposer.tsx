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

export const AskAiComposer = ({
  disabled,
  onSend,
}: {
  disabled: boolean;
  onSend: (text: string) => Promise<void> | void;
}) => {
  const { colorScheme } = useColorScheme();
  const insets = useSafeAreaInsets();
  const [value, setValue] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const canUseWhisper = useCanUseAiEngine("whisper");
  const { startRecording, stopRecording, isRecording, isRecorderBusy } =
    useExpoAudioRecorder();
  const { transcribeLocal } = useWhisperService();

  const canSend = value.trim().length > 0 && !disabled && !isRecording;
  const micDisabled =
    disabled || isTranscribing || isRecorderBusy || !canUseWhisper;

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
        if (text) await onSend(text);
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
      className="px-3 pt-2 border-t border-border"
      style={{
        borderTopColor: hsl("border", colorScheme),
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
          style={{ backgroundColor: hsl("muted", colorScheme) }}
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
        {canSend ? (
          <Pressable
            onPress={() => {
              void handleSend();
            }}
            accessibilityRole="button"
            accessibilityLabel={askAiSendAccessibilityLabel()}
            className="h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: hsl("primary", colorScheme) }}
          >
            <Icon
              name="arrow-up-from-line"
              size={18}
              color="primary-foreground"
            />
          </Pressable>
        ) : null}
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
          className="h-11 w-11 items-center justify-center rounded-full"
          style={{
            backgroundColor: isRecording
              ? hsl("destructive", colorScheme)
              : hsl("secondary", colorScheme),
            opacity: micDisabled && !isRecording ? 0.45 : 1,
          }}
        >
          <Icon
            name={isRecording ? "square" : "mic"}
            size={18}
            color={
              isRecording ? "destructive-foreground" : "secondary-foreground"
            }
          />
        </Pressable>
      </View>
    </View>
  );
};
