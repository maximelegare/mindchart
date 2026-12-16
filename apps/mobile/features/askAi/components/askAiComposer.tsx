import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  InteractionManager,
  Keyboard,
  Pressable,
  TextInput,
  View,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import Animated, {
  Easing,
  cancelAnimation,
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { LinearGradient } from "expo-linear-gradient";
import { PressableScale } from "pressto";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import {
  ASK_AI_KEYBOARD_GAP,
  ASK_AI_TOOLBAR_GAP,
} from "../hooks/useAskAiKeyboardOverlap";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useFileSystem } from "@/hooks/useFileSystem";
import { useCanUseAiEngine } from "@/features/aiManager";
import { useWhisperService } from "@/features/whisper/services/whisperService";
import { useAskAiComposerPrefillStore } from "../context/askAiComposerPrefillStore";
import { useAskAiRecording } from "../context/askAiRecordingContext";
import { useAskAiEditorChrome } from "../context/askAiEditorChromeContext";
import { useAskAiSetupStore } from "../context/askAiSetupStore";
import {
  askAiCommandCreateNotePlaceholder,
  askAiCommandRetrievePlaceholder,
  askAiInputPlaceholder,
  askAiSelectToolPlaceholder,
  askAiHideToolsAccessibilityLabel,
  askAiMicAccessibilityLabel,
  askAiSendAccessibilityLabel,
  askAiShowToolsAccessibilityLabel,
  askAiStopAccessibilityLabel,
  askAiTranscribingPlaceholder,
} from "../labels/askAiLabels";
import type { AskAiSendOptions } from "../hooks/useAskAiChat";
import {
  ASK_AI_COMMANDS,
  formatAskAiCommandMessage,
  getAskAiSlashMatches,
  type AskAiCommand,
} from "../data/askAiCommands";
import { AskAiComposerModelBar } from "./askAiChatModelSelect";
import { AskAiCommandToken, commandTokenLabel } from "./askAiCommandToken";
import { AskAiRecorderBar } from "./askAiRecorderBar";
import { AskAiSlashMenu } from "./askAiSlashMenu";
import { AskAiToolsIcon } from "./askAiToolsIcon";

const ACTION_SIZE = 44;
/** Match tab bar side inset so the composer tucks behind the footer. */
const SIDE_GUTTER = 4;
const CARD_INSET = 10;
const CARD_RADIUS = 16;
export const ASK_AI_COMPOSER_REST_HEIGHT = 96;
/** Extra space between the last chat message and the text input. */
export const ASK_AI_CHAT_COMPOSER_GAP = 24;
const INPUT_FONT_SIZE = 16;
const INPUT_LINE_HEIGHT = 22;
const INPUT_PADDING_V = 8;
const INPUT_MAX_LINES = 3;
const INPUT_MIN_HEIGHT = 40;
const INPUT_MAX_HEIGHT =
  INPUT_MIN_HEIGHT + INPUT_LINE_HEIGHT * (INPUT_MAX_LINES - 1);
const ENTER_DISTANCE =
  ASK_AI_COMPOSER_REST_HEIGHT + LAYOUT_SIZES.TAB_BAR_HEIGHT;
export const ASK_AI_COMPOSER_ENTER_MS = 320;
export const ASK_AI_COMPOSER_ENTER_EASING = Easing.out(Easing.cubic);

export const AskAiComposer = ({
  disabled,
  onSend,
  onStop,
}: {
  disabled: boolean;
  onSend: (text: string, options?: AskAiSendOptions) => Promise<void> | void;
  onStop?: () => void;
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
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const setupExpanded = useAskAiSetupStore((state) => state.expanded);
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
  const sendGradient: [string, string] =
    colorScheme === "dark"
      ? ["hsl(150, 38%, 18%)", "hsl(145, 46%, 28%)"]
      : ["hsl(150, 45%, 22%)", hsl("primary", "theme", "light")];
  const cardColor = hsl("footer", colorScheme);
  const cardBorder = hsl("border", colorScheme);
  const pageBackground = hsl("background", colorScheme);
  const bottomInset = 8;
  const { composerFocused, keyboardOverlap, setComposerFocused } =
    useAskAiEditorChrome();
  const [toolsMenuOpen, setToolsMenuOpen] = useState(false);
  const [inputHeight, setInputHeight] = useState(INPUT_MIN_HEIGHT);
  const enterProgress = useSharedValue(0);
  const enterStyle = useAnimatedStyle(() => ({
    opacity: enterProgress.value,
    transform: [
      {
        translateY: interpolate(
          enterProgress.value,
          [0, 1],
          [ENTER_DISTANCE, 0]
        ),
      },
    ],
  }));
  const keyboardLiftStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateY: composerFocused.value > 0 ? -keyboardOverlap.value : 0,
      },
    ],
  }));

  useFocusEffect(
    useCallback(() => {
      cancelAnimation(enterProgress);
      enterProgress.value = 0;
      enterProgress.value = withTiming(1, {
        duration: ASK_AI_COMPOSER_ENTER_MS,
        easing: ASK_AI_COMPOSER_ENTER_EASING,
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

  const chipsEnabled =
    canUseLlamaChat && !setupExpanded && !recorderActive && !isTranscribing;
  const hasText = value.trim().length > 0;
  const requiresTool = !canUseFunctionModel;
  const showInput =
    !requiresTool || command !== null || recorderActive || isTranscribing;
  const canSend =
    hasText &&
    !disabled &&
    !setupExpanded &&
    !recorderActive &&
    !isTranscribing &&
    (!requiresTool || command !== null);
  const placeholder = isTranscribing
    ? askAiTranscribingPlaceholder()
    : command
      ? command.toolName === "retrieve_notes"
        ? askAiCommandRetrievePlaceholder()
        : askAiCommandCreateNotePlaceholder()
      : askAiInputPlaceholder();

  const handleSelectSlashCommand = useCallback((next: AskAiCommand) => {
    setCommand(next);
    setValue("");
    setToolsMenuOpen(false);
  }, []);

  const dismissToolsMenu = useCallback(() => {
    setToolsMenuOpen(false);
    setValue((current) =>
      getAskAiSlashMatches(current).length > 0 ? "" : current
    );
  }, []);

  const toggleToolsMenu = useCallback(() => {
    if (!chipsEnabled) return;
    setToolsMenuOpen((open) => !open);
    inputRef.current?.focus();
  }, [chipsEnabled]);

  useEffect(() => {
    if (chipsEnabled) return;
    setToolsMenuOpen(false);
  }, [chipsEnabled]);

  useEffect(() => {
    if (!setupExpanded) return;
    Keyboard.dismiss();
    setComposerFocused(false);
    setToolsMenuOpen(false);
  }, [setComposerFocused, setupExpanded]);

  useEffect(() => {
    if (!toolsMenuOpen) return;
    if (value.length > 0 && !value.startsWith("/")) {
      setToolsMenuOpen(false);
    }
  }, [toolsMenuOpen, value]);

  const prefillNonce = useAskAiComposerPrefillStore((state) => state.nonce);

  useEffect(() => {
    if (prefillNonce === 0) return;
    const next = useAskAiComposerPrefillStore.getState();
    setValue(next.text);
    setCommand(next.command);
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [prefillNonce]);

  useEffect(() => {
    if (!command) {
      if (requiresTool) Keyboard.dismiss();
      return;
    }
    if (setupExpanded) return;
    const frame = requestAnimationFrame(() => {
      inputRef.current?.focus();
    });
    return () => cancelAnimationFrame(frame);
  }, [command, requiresTool, setupExpanded]);

  const showSend = canSend || !canUseWhisper;
  const micDisabled =
    disabled ||
    setupExpanded ||
    isTranscribing ||
    isRecorderBusy ||
    !canUseWhisper ||
    recorderActive ||
    (requiresTool && command === null);

  const sendComposed = useCallback(
    async (text: string, selected: AskAiCommand | null, fromVoice: boolean) => {
      const payload = selected
        ? formatAskAiCommandMessage(selected.token, text)
        : text;
      setValue("");
      setCommand(null);
      setInputHeight(INPUT_MIN_HEIGHT);
      Keyboard.dismiss();
      await onSend(payload, {
        command: selected,
        ...(fromVoice ? { fromVoice: true } : {}),
      });
    },
    [onSend]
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

  const slashMatches =
    !command && chipsEnabled && showInput ? getAskAiSlashMatches(value) : [];
  const menuCommands: AskAiCommand[] =
    slashMatches.length > 0
      ? slashMatches
      : toolsMenuOpen && !command && chipsEnabled && showInput
        ? [...ASK_AI_COMMANDS]
        : [];
  const toolsPopupOpen = menuCommands.length > 0;

  return (
    <>
      {toolsPopupOpen ? (
        <Pressable
          onPress={dismissToolsMenu}
          accessibilityRole="button"
          accessibilityLabel={askAiHideToolsAccessibilityLabel()}
          style={{
            position: "absolute",
            top: 0,
            right: 0,
            bottom: 0,
            left: 0,
            zIndex: 14,
          }}
        />
      ) : null}
      <Animated.View
        pointerEvents="box-none"
        style={[
          {
            position: "absolute",
            left: CARD_INSET,
            right: CARD_INSET,
            bottom: ASK_AI_TOOLBAR_GAP,
            zIndex: 15,
            elevation: 0,
            overflow: "visible",
          },
          keyboardLiftStyle,
        ]}
      >
        <Animated.View style={[{ overflow: "visible" }, enterStyle]}>
          <View
            style={{
              overflow: "visible",
              backgroundColor: cardColor,
              borderColor: cardBorder,
              borderWidth: 1,
              borderRadius: CARD_RADIUS,
            }}
          >
            <View style={{ overflow: "visible" }}>
              {toolsPopupOpen ? (
                <AskAiSlashMenu
                  commands={menuCommands}
                  onSelect={handleSelectSlashCommand}
                />
              ) : null}
              <View
                className="flex-row items-end gap-2 pt-2"
                style={{
                  paddingHorizontal: 12 + SIDE_GUTTER,
                  paddingBottom: 2,
                }}
              >
                {showInput ? (
                  <View className="flex-1 min-w-0 px-3 py-1">
                    {command ? (
                      <AskAiCommandToken
                        token={command.token}
                        onPress={() => {
                          setCommand(null);
                        }}
                      />
                    ) : null}
                    <TextInput
                      ref={inputRef}
                      value={value}
                      onFocus={() => setComposerFocused(true)}
                      onBlur={() => setComposerFocused(false)}
                      onChangeText={setValue}
                      placeholder={placeholder}
                      placeholderTextColor={hsl(
                        "muted-foreground",
                        colorScheme
                      )}
                      editable={
                        !disabled &&
                        !setupExpanded &&
                        !recorderActive &&
                        !isTranscribing
                      }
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
                ) : (
                  <View className="min-h-10 flex-1 min-w-0 flex-row flex-wrap items-center gap-2 px-1">
                    {ASK_AI_COMMANDS.map((item) => (
                      <Pressable
                        key={item.token}
                        onPress={() => {
                          if (!chipsEnabled) return;
                          setCommand(item);
                        }}
                        disabled={!chipsEnabled}
                        accessibilityRole="button"
                        accessibilityLabel={commandTokenLabel(item.token)}
                        accessibilityState={{ disabled: !chipsEnabled }}
                        className="h-9 items-center justify-center px-3"
                        style={{
                          backgroundColor: hsl("muted", colorScheme).replace(
                            /^hsl\((.+)\)$/,
                            "hsla($1, 0.35)"
                          ),
                          borderRadius: 8,
                          opacity: chipsEnabled ? 1 : 0.4,
                        }}
                      >
                        <Typography
                          variant="span"
                          style={{
                            color: chipsEnabled
                              ? hsl("foreground", colorScheme)
                              : hsl("muted-foreground", colorScheme),
                            fontSize: 14,
                            lineHeight: 18,
                            includeFontPadding: false,
                            fontFamily: "QuicksandBold",
                          }}
                        >
                          {commandTokenLabel(item.token)}
                        </Typography>
                      </Pressable>
                    ))}
                  </View>
                )}
                {!requiresTool ? (
                  <Button
                    variant="ghost"
                    size="icon"
                    cornerRadius="full"
                    onPress={toggleToolsMenu}
                    disabled={!chipsEnabled}
                    className="h-11 w-11 active:opacity-100"
                    accessibilityRole="button"
                    accessibilityLabel={
                      toolsPopupOpen
                        ? askAiHideToolsAccessibilityLabel()
                        : askAiShowToolsAccessibilityLabel()
                    }
                    accessibilityState={{
                      disabled: !chipsEnabled,
                      expanded: toolsPopupOpen,
                    }}
                  >
                    <AskAiToolsIcon
                      color={chipsEnabled ? "foreground" : "muted-foreground"}
                      size={26}
                      open={toolsPopupOpen}
                    />
                  </Button>
                ) : null}
                {disabled ? (
                  <PressableScale
                    onPress={() => onStop?.()}
                    accessibilityRole="button"
                    accessibilityLabel={askAiStopAccessibilityLabel()}
                    shouldCancelWhenOutside={false}
                    style={{
                      width: ACTION_SIZE,
                      height: ACTION_SIZE,
                      borderRadius: ACTION_SIZE / 2,
                      overflow: "hidden",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: hsl("destructive", colorScheme),
                    }}
                  >
                    <View
                      style={{
                        width: 14,
                        height: 14,
                        borderRadius: 3,
                        backgroundColor: hsl(
                          "destructive-foreground",
                          colorScheme
                        ),
                      }}
                    />
                  </PressableScale>
                ) : showSend ? (
                  <PressableScale
                    onPress={() => {
                      void handleSend();
                    }}
                    disabled={!canSend}
                    accessibilityRole="button"
                    accessibilityLabel={askAiSendAccessibilityLabel()}
                    accessibilityState={{ disabled: !canSend }}
                    shouldCancelWhenOutside={false}
                    style={{
                      width: ACTION_SIZE,
                      height: ACTION_SIZE,
                      borderRadius: ACTION_SIZE / 2,
                      overflow: "hidden",
                      opacity: canSend ? 1 : 0.45,
                    }}
                  >
                    <View
                      style={{
                        width: ACTION_SIZE,
                        height: ACTION_SIZE,
                        borderRadius: ACTION_SIZE / 2,
                        overflow: "hidden",
                      }}
                    >
                      <LinearGradient
                        colors={sendGradient}
                        start={{ x: 0, y: 0 }}
                        end={{ x: 1, y: 1 }}
                        style={{
                          width: ACTION_SIZE,
                          height: ACTION_SIZE,
                          borderRadius: ACTION_SIZE / 2,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Icon
                          name="send-horizontal"
                          size={18}
                          color="primary-foreground"
                        />
                      </LinearGradient>
                    </View>
                  </PressableScale>
                ) : (
                  <PressableScale
                    onPress={() => {
                      void handleMic();
                    }}
                    disabled={micDisabled}
                    accessibilityRole="button"
                    accessibilityLabel={askAiMicAccessibilityLabel()}
                    accessibilityHint={
                      requiresTool && command === null
                        ? askAiSelectToolPlaceholder()
                        : undefined
                    }
                    accessibilityState={{ disabled: micDisabled }}
                    shouldCancelWhenOutside={false}
                    style={{
                      width: ACTION_SIZE,
                      height: ACTION_SIZE,
                      borderRadius: ACTION_SIZE / 2,
                      overflow: "hidden",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: actionColor,
                      opacity: micDisabled ? 0.45 : 1,
                    }}
                  >
                    <Icon name="mic" size={18} color="primary-foreground" />
                  </PressableScale>
                )}
              </View>
              {!recorderVisible ? (
                <View
                  style={{
                    paddingHorizontal: 12 + SIDE_GUTTER + 12,
                    paddingBottom: bottomInset,
                    paddingTop: 10,
                  }}
                >
                  <AskAiComposerModelBar />
                </View>
              ) : null}
            </View>
          </View>
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: "100%",
              left: 0,
              right: 0,
              height: ASK_AI_KEYBOARD_GAP + 16,
              backgroundColor: pageBackground,
            }}
          />
          {recorderVisible ? (
            <AskAiRecorderBar
              open={recorderActive}
              fileURI={fileURI}
              isRecording={isRecording}
              isPlaying={isPlaying}
              isTransitioning={isRecorderBusy}
              disabled={isTranscribing}
              bottomInset={bottomInset}
              anchorBottom={0}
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
      </Animated.View>
    </>
  );
};
