import React, { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, TextInput, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useFileSystem } from "@/hooks/useFileSystem";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useWhisperService } from "@/features/whisper/services/whisperService";
import { useAskAiRecording } from "../context/askAiRecordingContext";
import {
  askAiInputPlaceholder,
  askAiMicAccessibilityLabel,
  askAiSendAccessibilityLabel,
} from "../labels/askAiLabels";
import type { AskAiSendOptions } from "../hooks/useAskAiChat";
import { AskAiRecorderBar } from "./askAiRecorderBar";

const ACTION_SIZE = 44;

export const AskAiComposer = ({
  disabled,
  onSend,
}: {
  disabled: boolean;
  onSend: (text: string, options?: AskAiSendOptions) => Promise<void> | void;
}) => {
  const { colorScheme } = useColorScheme();
  const { deleteFile } = useFileSystem();
  const [value, setValue] = useState("");
  const [isTranscribing, setIsTranscribing] = useState(false);
  const canUseWhisper = useCanUseAiEngine("whisper");
  const {
    fileURI,
    clipSeconds,
    isRecording,
    isPlaying,
    isRecorderBusy,
    durationMillis,
    positionSeconds,
    recorderActive,
    startRecording,
    stopRecording,
    restartRecording,
    discardRecording,
    takeRecording,
    sendNonce,
    play,
    stopPlaying,
    seekTo,
  } = useAskAiRecording();
  const { transcribeLocal } = useWhisperService();
  const [recorderVisible, setRecorderVisible] = useState(recorderActive);
  const actionColor = hsl("primary", colorScheme);
  const inputColor = hsl("muted", colorScheme);
  const borderColor = hsl("border", colorScheme);
  const bottomInset = 8;

  useEffect(() => {
    if (recorderActive) setRecorderVisible(true);
  }, [recorderActive]);

  const hideRecorder = useCallback(() => {
    setRecorderVisible(false);
  }, []);

  const hasText = value.trim().length > 0;
  const canSend = hasText && !disabled && !recorderActive && !isTranscribing;
  const showSend = canSend;
  const micDisabled =
    disabled ||
    isTranscribing ||
    isRecorderBusy ||
    !canUseWhisper ||
    recorderActive;

  const handleSend = async () => {
    const text = value.trim();
    if (!text || disabled || recorderActive) return;
    setValue("");
    Keyboard.dismiss();
    await onSend(text);
  };

  const transcribeAndSend = useCallback(
    async (uri: string | null) => {
      if (!uri) return;
      setIsTranscribing(true);
      try {
        const transcript = await transcribeLocal(uri);
        const text = transcript.trim();
        setIsTranscribing(false);
        if (text) await onSend(text, { fromVoice: true });
      } catch (error) {
        console.error("Ask AI transcription failed:", error);
      } finally {
        setIsTranscribing(false);
        await deleteFile(uri);
      }
    },
    [deleteFile, onSend, transcribeLocal]
  );

  const handleMic = async () => {
    if (micDisabled) return;
    Keyboard.dismiss();
    await startRecording();
  };

  const handleSendRecording = useCallback(async () => {
    if (isRecorderBusy || isTranscribing) return;
    const uri = await takeRecording();
    await transcribeAndSend(uri);
  }, [isRecorderBusy, isTranscribing, takeRecording, transcribeAndSend]);

  const handleSendRecordingRef = useRef(handleSendRecording);
  handleSendRecordingRef.current = handleSendRecording;

  useEffect(() => {
    if (sendNonce === 0) return;
    void handleSendRecordingRef.current();
  }, [sendNonce]);

  return (
    <View
      style={{
        position: "relative",
        overflow: "visible",
        zIndex: 2,
        borderTopWidth: 1,
        borderTopColor: borderColor,
      }}
    >
      <View className="px-3 pt-2" style={{ paddingBottom: bottomInset }}>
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
              editable={!disabled && !recorderActive && !isTranscribing}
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
              className="items-center justify-center"
              style={{
                width: ACTION_SIZE,
                height: ACTION_SIZE,
                borderRadius: ACTION_SIZE / 2,
                backgroundColor: actionColor,
              }}
            >
              <Icon name="send" size={18} color="primary-foreground" />
            </Pressable>
          ) : (
            <Pressable
              onPress={() => {
                void handleMic();
              }}
              disabled={micDisabled}
              accessibilityRole="button"
              accessibilityLabel={askAiMicAccessibilityLabel()}
              className="items-center justify-center"
              style={{
                width: ACTION_SIZE,
                height: ACTION_SIZE,
                borderRadius: ACTION_SIZE / 2,
                backgroundColor: actionColor,
                opacity: micDisabled ? 0.45 : 1,
              }}
            >
              <Icon name="mic" size={18} color="primary-foreground" />
            </Pressable>
          )}
        </View>
      </View>
      {recorderVisible ? (
        <AskAiRecorderBar
          open={recorderActive}
          fileURI={fileURI}
          isRecording={isRecording}
          isPlaying={isPlaying}
          isTransitioning={isRecorderBusy}
          disabled={isTranscribing}
          bottomInset={bottomInset}
          positionSeconds={positionSeconds}
          durationMillis={Math.max(
            durationMillis === 1 ? 0 : durationMillis,
            clipSeconds
          )}
          timerSeconds={isPlaying ? positionSeconds : clipSeconds}
          onHidden={hideRecorder}
          onStartRecording={restartRecording}
          onStopRecording={async () => {
            await stopRecording();
          }}
          onPlay={play}
          onStopPlaying={stopPlaying}
          onSeek={seekTo}
          onDelete={() => {
            void discardRecording();
          }}
          onSend={() => {
            void handleSendRecording();
          }}
        />
      ) : null}
    </View>
  );
};
