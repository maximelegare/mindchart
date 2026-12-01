import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  InteractionManager,
  Keyboard,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { KeyboardStickyView } from "react-native-keyboard-controller";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Icon } from "@/components/ui/icons/icon";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useFileSystem } from "@/hooks/useFileSystem";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useWhisperService } from "@/features/whisper/services/whisperService";
import { useAskAiRecording } from "../context/askAiRecordingContext";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import {
  askAiCommandCreateNotePlaceholder,
  askAiCommandRetrievePlaceholder,
  askAiInputPlaceholder,
  askAiSelectToolPlaceholder,
  askAiMicAccessibilityLabel,
  askAiSendAccessibilityLabel,
  askAiTranscribingPlaceholder,
} from "../labels/askAiLabels";
import type { AskAiSendOptions } from "../hooks/useAskAiChat";
import {
  formatAskAiCommandMessage,
  type AskAiCommand,
} from "../data/askAiCommands";
import { AskAiCommandToken } from "./askAiCommandToken";
import {
  ASK_AI_CHIP_BAR_HEIGHT,
  AskAiComposerChips,
} from "./askAiComposerChips";
import { AskAiRecorderBar } from "./askAiRecorderBar";

const ACTION_SIZE = 44;
/** Match tab bar side inset so the composer tucks behind the footer. */
const SIDE_GUTTER = 4;
const FOOTER_RADIUS = LAYOUT_SIZES.TAB_TOP_RADIUS;
/** Extra footer-colored fill kept behind the tab bar so a seam cannot flash
 * while the keyboard is finishing its hide animation. */
const FOOTER_TAIL = LAYOUT_SIZES.TAB_BAR_HEIGHT + FOOTER_RADIUS;
export const ASK_AI_COMPOSER_REST_HEIGHT = 56;
const INPUT_FONT_SIZE = 16;
const INPUT_LINE_HEIGHT = 22;
const INPUT_PADDING_V = 8;
const INPUT_MAX_LINES = 3;
const INPUT_MIN_HEIGHT = 40;
const INPUT_MAX_HEIGHT =
  INPUT_MIN_HEIGHT + INPUT_LINE_HEIGHT * (INPUT_MAX_LINES - 1);
const COMMAND_TOKEN_HEIGHT = 28;
const ENTER_DISTANCE = ASK_AI_COMPOSER_REST_HEIGHT + FOOTER_TAIL;
const ENTER_MS = 320;
const ENTER_EASING = Easing.out(Easing.cubic);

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
  const [command, setCommand] = useState<AskAiCommand | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const inputRef = useRef<TextInput>(null);
  const commandRef = useRef<AskAiCommand | null>(null);
  commandRef.current = command;
  const canUseWhisper = useCanUseAiEngine("whisper");
  const canUseFunctionModel = useCanUseAiEngine("llamaFunction");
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
    voiceCommand,
    sendNonce,
    play,
    stopPlaying,
    seekTo,
  } = useAskAiRecording();
  const { transcribeLocal } = useWhisperService();
  const [recorderVisible, setRecorderVisible] = useState(recorderActive);
  const actionColor = hsl("primary", colorScheme);
  const footerColor = hsl("footer", colorScheme);
  const bottomInset = 8;
  const { noteEditorActive, composerExtraHeight } = useAskAiEditorChrome();
  const [inputHeight, setInputHeight] = useState(INPUT_MIN_HEIGHT);
  const enterProgress = useSharedValue(0);
  const enterStyle = useAnimatedStyle(() => {
    const hidden = noteEditorActive.value > 0;
    return {
      opacity: hidden ? 0 : enterProgress.value,
      pointerEvents: hidden ? "none" : "auto",
      transform: [
        {
          translateY: interpolate(
            enterProgress.value,
            [0, 1],
            [ENTER_DISTANCE, 0]
          ),
        },
      ],
    };
  });

  useFocusEffect(
    useCallback(() => {
      cancelAnimation(enterProgress);
      enterProgress.value = 0;
      enterProgress.value = withTiming(1, {
        duration: ENTER_MS,
        easing: ENTER_EASING,
      });
      return () => {
        cancelAnimation(enterProgress);
        enterProgress.value = 0;
      };
    }, [enterProgress])
  );

  useEffect(() => {
    if (recorderActive) setRecorderVisible(true);
  }, [recorderActive]);

  const hideRecorder = useCallback(() => {
    setRecorderVisible(false);
  }, []);

  const chipsEnabled = !recorderActive && !isTranscribing;
  const hasText = value.trim().length > 0;
  const requiresTool = !canUseFunctionModel;
  const canSend =
    hasText &&
    !disabled &&
    !recorderActive &&
    !isTranscribing &&
    (!requiresTool || command !== null);
  const placeholder = isTranscribing
    ? askAiTranscribingPlaceholder()
    : command
      ? command.token === "@retrieve_content"
        ? askAiCommandRetrievePlaceholder()
        : askAiCommandCreateNotePlaceholder()
      : requiresTool
        ? askAiSelectToolPlaceholder()
        : askAiInputPlaceholder();

  const keepInputFocused = useCallback(() => {
    requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
  }, []);

  const handleSelectCommand = useCallback(
    (next: AskAiCommand) => {
      keepInputFocused();
      setCommand((current) => (current?.token === next.token ? null : next));
    },
    [keepInputFocused]
  );

  useEffect(() => {
    composerExtraHeight.value = withTiming(
      inputHeight - INPUT_MIN_HEIGHT + (command ? COMMAND_TOKEN_HEIGHT : 0),
      { duration: 120 }
    );
  }, [command, composerExtraHeight, inputHeight]);
  const showSend = canSend;
  const micDisabled =
    disabled ||
    isTranscribing ||
    isRecorderBusy ||
    !canUseWhisper ||
    recorderActive;

  const sendComposed = useCallback(
    async (text: string, selected: AskAiCommand | null, fromVoice: boolean) => {
      const payload = selected
        ? formatAskAiCommandMessage(selected.token, text)
        : text;
      setValue("");
      setCommand(null);
      setInputHeight(INPUT_MIN_HEIGHT);
      composerExtraHeight.value = withTiming(0, { duration: 120 });
      Keyboard.dismiss();
      await onSend(payload, {
        command: selected,
        ...(fromVoice ? { fromVoice: true } : {}),
      });
    },
    [composerExtraHeight, onSend]
  );

  const handleSend = async () => {
    const text = value.trim();
    if (!text || disabled || recorderActive) return;
    if (!canUseFunctionModel && !command) return;
    await sendComposed(text, command, false);
  };

  const transcribeAndSend = useCallback(
    async (uri: string | null, selected: AskAiCommand | null) => {
      if (!uri) return;
      if (selected) setCommand(selected);
      setIsTranscribing(true);
      try {
        const transcript = await transcribeLocal(uri);
        const text = transcript.trim();
        if (!text) return;
        setValue(text);
        setIsTranscribing(false);
        await new Promise<void>((resolve) => {
          InteractionManager.runAfterInteractions(() => resolve());
        });
        await sendComposed(text, selected, true);
      } catch (error) {
        console.error("Ask AI transcription failed:", error);
      } finally {
        setIsTranscribing(false);
        await deleteFile(uri);
      }
    },
    [deleteFile, sendComposed, transcribeLocal]
  );

  const handleMic = async () => {
    if (micDisabled) return;
    Keyboard.dismiss();
    await startRecording(commandRef.current);
  };

  const handleSendRecording = useCallback(async () => {
    if (isRecorderBusy || isTranscribing) return;
    const selected = commandRef.current ?? voiceCommand;
    if (!canUseFunctionModel && !selected) return;
    const uri = await takeRecording();
    await transcribeAndSend(uri, selected);
  }, [
    canUseFunctionModel,
    isRecorderBusy,
    isTranscribing,
    takeRecording,
    transcribeAndSend,
    voiceCommand,
  ]);

  const handleSendRecordingRef = useRef(handleSendRecording);
  handleSendRecordingRef.current = handleSendRecording;

  useEffect(() => {
    if (sendNonce === 0) return;
    void handleSendRecordingRef.current();
  }, [sendNonce]);

  useEffect(() => {
    return () => {
      composerExtraHeight.value = 0;
    };
  }, [composerExtraHeight]);

  return (
    <KeyboardStickyView
      offset={{
        closed: 0,
        opened: LAYOUT_SIZES.TAB_BAR_HEIGHT + FOOTER_RADIUS,
      }}
      pointerEvents="box-none"
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: -FOOTER_TAIL,
        zIndex: 15,
        elevation: 0,
        overflow: "visible",
      }}
    >
      <Animated.View style={[{ overflow: "visible" }, enterStyle]}>
        <View
          style={{
            backgroundColor: footerColor,
            borderTopLeftRadius: recorderVisible ? 0 : FOOTER_RADIUS,
            borderTopRightRadius: recorderVisible ? 0 : FOOTER_RADIUS,
          }}
        >
          <View
            className="flex-row items-end gap-2 pt-2"
            style={{
              paddingHorizontal: 12 + SIDE_GUTTER,
              paddingBottom: bottomInset,
            }}
          >
            <View className="flex-1 min-w-0 px-3 py-1">
              {command ? (
                <AskAiCommandToken
                  token={command.token}
                  onPress={() => {
                    keepInputFocused();
                    setCommand(null);
                  }}
                />
              ) : null}
              <TextInput
                ref={inputRef}
                value={value}
                onChangeText={setValue}
                placeholder={placeholder}
                placeholderTextColor={hsl("muted-foreground", colorScheme)}
                editable={!disabled && !recorderActive && !isTranscribing}
                multiline
                scrollEnabled={inputHeight >= INPUT_MAX_HEIGHT}
                textAlignVertical="top"
                onKeyPress={({ nativeEvent }) => {
                  if (
                    nativeEvent.key === "Backspace" &&
                    value.length === 0 &&
                    command
                  ) {
                    setCommand(null);
                  }
                }}
                onContentSizeChange={(event) => {
                  const next = Math.min(
                    INPUT_MAX_HEIGHT,
                    Math.max(
                      INPUT_MIN_HEIGHT,
                      event.nativeEvent.contentSize.height
                    )
                  );
                  setInputHeight(next);
                }}
                onSubmitEditing={() => {
                  void handleSend();
                }}
                style={{
                  width: "100%",
                  height: inputHeight,
                  maxHeight: INPUT_MAX_HEIGHT,
                  minHeight: INPUT_MIN_HEIGHT,
                  color: hsl("foreground", colorScheme),
                  paddingVertical: INPUT_PADDING_V,
                  fontSize: INPUT_FONT_SIZE,
                  lineHeight: INPUT_LINE_HEIGHT,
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
          <AskAiComposerChips
            enabled={chipsEnabled}
            selected={command}
            onSelect={handleSelectCommand}
          />
          <View style={{ height: FOOTER_TAIL, backgroundColor: footerColor }} />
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
            anchorBottom={FOOTER_TAIL}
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
      </Animated.View>
    </KeyboardStickyView>
  );
};
