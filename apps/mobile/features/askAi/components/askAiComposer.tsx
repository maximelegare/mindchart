import React, { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Pressable, TextInput, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useFileSystem } from "@/hooks/useFileSystem";
import { normalizePath } from "@/utils/path";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useExpoAudioPlayer } from "@/features/notes/noteCreation/features/audio/player/hooks/useExpoAudioPlayer";
import { useExpoAudioRecorder } from "@/features/notes/noteCreation/features/audio/recorder/hooks/useExpoAudioRecorder";
import { useWhisperService } from "@/features/whisper/services/whisperService";
import {
  askAiInputPlaceholder,
  askAiMicAccessibilityLabel,
  askAiSendAccessibilityLabel,
  askAiTranscribingLabel,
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
  const insets = useSafeAreaInsets();
  const { deleteFile } = useFileSystem();
  const [value, setValue] = useState("");
  const [fileURI, setFileURI] = useState<string | null>(null);
  const [clipSeconds, setClipSeconds] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const canUseWhisper = useCanUseAiEngine("whisper");
  const {
    startRecording,
    stopRecording,
    isRecording,
    durationMs,
    isRecorderBusy,
  } = useExpoAudioRecorder();
  const { transcribeLocal } = useWhisperService();
  const recorderOpen = isRecording || Boolean(fileURI);
  const [recorderVisible, setRecorderVisible] = useState(false);
  const stopRecordingRef = useRef(stopRecording);
  stopRecordingRef.current = stopRecording;
  const {
    isPlaying,
    startPlaying,
    stopPlaying,
    durationMillis,
    positionSeconds,
    seekTo,
  } = useExpoAudioPlayer({ uri: fileURI });

  useEffect(() => {
    if (recorderOpen) setRecorderVisible(true);
  }, [recorderOpen]);

  useEffect(() => {
    if (isRecording && durationMs > 0) {
      setClipSeconds(durationMs / 1000);
    }
  }, [durationMs, isRecording]);

  const hideRecorder = useCallback(() => {
    setRecorderVisible(false);
  }, []);

  const hasText = value.trim().length > 0;
  const canSend = hasText && !disabled && !recorderOpen && !isTranscribing;
  const showSend = canSend;
  const micDisabled =
    disabled ||
    isTranscribing ||
    isRecorderBusy ||
    !canUseWhisper ||
    recorderOpen;
  const actionColor = hsl("primary", colorScheme);
  const inputColor = hsl("muted", colorScheme);
  const borderColor = hsl("border", colorScheme);
  const bottomInset = Math.max(insets.bottom, 8);

  useEffect(() => {
    return () => {
      void stopRecordingRef.current();
    };
  }, []);

  const handleSend = async () => {
    const text = value.trim();
    if (!text || disabled || recorderOpen) return;
    setValue("");
    Keyboard.dismiss();
    await onSend(text);
  };

  const transcribeAndSend = async (uri: string | null) => {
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
  };

  const handleMic = async () => {
    if (micDisabled) return;
    Keyboard.dismiss();
    await startRecording();
  };

  const handleStartRecording = async () => {
    stopPlaying();
    if (fileURI) {
      await deleteFile(fileURI);
      setFileURI(null);
    }
    setClipSeconds(0);
    await startRecording();
  };

  const handleStopRecording = async () => {
    stopPlaying();
    setClipSeconds(durationMs / 1000);
    const uri = normalizePath(await stopRecording());
    setFileURI(uri);
  };

  const handleDelete = async () => {
    stopPlaying();
    if (isRecording) {
      const uri = normalizePath(await stopRecording());
      if (uri) await deleteFile(uri);
    } else if (fileURI) {
      await deleteFile(fileURI);
    }
    setFileURI(null);
    setClipSeconds(0);
  };

  const handleSendRecording = async () => {
    if (isRecorderBusy || isTranscribing) return;
    stopPlaying();
    let uri = fileURI;
    if (isRecording) {
      uri = normalizePath(await stopRecording());
      setFileURI(uri);
    }
    setFileURI(null);
    await transcribeAndSend(uri);
  };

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
        {isTranscribing && !recorderOpen ? (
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
              editable={!disabled && !recorderOpen && !isTranscribing}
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
          open={recorderOpen}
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
          onStartRecording={handleStartRecording}
          onStopRecording={handleStopRecording}
          onPlay={startPlaying}
          onStopPlaying={stopPlaying}
          onSeek={seekTo}
          onDelete={() => {
            void handleDelete();
          }}
          onSend={() => {
            void handleSendRecording();
          }}
        />
      ) : null}
    </View>
  );
};
