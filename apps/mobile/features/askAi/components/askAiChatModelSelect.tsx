import React, { useCallback, useEffect, useState } from "react";
import { Pressable, View } from "react-native";
import Animated, {
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetScrollView,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons/icon";
import { Check } from "@/lib/icons/Check";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { cn } from "@/lib/cn";
import { CHAT_MODELS } from "@/features/llama/data/models/chat/chatModels";
import { useLlamaChat } from "@/features/llama/hooks/useLlamaChat";
import { useAISettingsPreferences } from "@/features/settings/context/ai";
import { useModal } from "@/components/ui/modal/modal";
import { LlamaChatSettingsContent } from "@/features/settings/features/ai/llamaChat/llamaChatSettingsContent";
import {
  hasDownloadedEngineModel,
  settingsAiEngineRowStatus,
  settingsAiEngineStatusColor,
  useCanUseAiEngine,
  type AiEngineStatusTone,
} from "@/features/aiManager";
import {
  settingsAiNoModel,
  settingsAiProviderLocal,
  settingsAiProviderLocalDownloadRequired,
} from "@/features/settings/features/ai/labels/settingsAiLabels";
import {
  askAiChatModelSelectAccessibilityLabel,
  askAiChatModelSetupRequiredLabel,
  askAiChatModelSheetTitle,
  askAiChatModelsSectionLabel,
  askAiChatModelsSettingsAccessibilityLabel,
  askAiSetupRequiredLabel,
} from "../labels/askAiLabels";
import { useAskAiOtherModelsSection } from "./askAiOtherModelsSection";
import { AskAiModelChipFlare } from "./askAiModelChipFlare";
import { useAskAiSetupStore } from "../context/askAiSetupStore";
import {
  askAiImportanceColor,
  askAiSetupToneColor,
} from "../utils/askAiSetupStatus";

const CHIP_ALERT_MS = 280;

const SetupChipLabel = ({
  children,
  alert,
}: {
  children: React.ReactNode;
  alert: boolean;
}) => {
  const { colorScheme } = useColorScheme();
  const restColor = hsl("muted-foreground", colorScheme);
  const alertColor = hsl("foreground-errors", colorScheme);
  const progress = useSharedValue(alert ? 1 : 0);

  useEffect(() => {
    progress.value = withTiming(alert ? 1 : 0, { duration: CHIP_ALERT_MS });
  }, [alert, progress]);

  const colorStyle = useAnimatedStyle(() => ({
    color: interpolateColor(progress.value, [0, 1], [restColor, alertColor]),
  }));

  return (
    <Animated.Text
      numberOfLines={1}
      style={[
        {
          fontSize: 11,
          lineHeight: 14,
          includeFontPadding: false,
          maxWidth: 220,
          fontFamily: "QuicksandRegular",
        },
        colorStyle,
      ]}
    >
      {children}
    </Animated.Text>
  );
};

type ChatModelKey = keyof typeof CHAT_MODELS;

const MODEL_ENTRIES = Object.entries(CHAT_MODELS) as Array<
  [ChatModelKey, (typeof CHAT_MODELS)[ChatModelKey]]
>;

export const AskAiChatModelSelect = ({
  plain = false,
  disabled = false,
}: {
  plain?: boolean;
  disabled?: boolean;
} = {}) => {
  const { colorScheme } = useColorScheme();
  const { openModal, closeModal } = useModal();
  const llamaChatPreference = useAISettingsPreferences(
    (state) => state.llamaChat
  );
  const setLlamaChatModel = useAISettingsPreferences(
    (state) => state.setLlamaChatModel
  );
  const aiInitModes = useAISettingsPreferences((state) => state.aiInitModes);
  const currentName =
    CHAT_MODELS[llamaChatPreference]?.name ?? settingsAiNoModel();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const unsolvedHighlight = useAskAiSetupStore(
    (state) => state.unsolvedHighlight
  );
  const setUnsolvedHighlight = useAskAiSetupStore(
    (state) => state.setUnsolvedHighlight
  );
  const chipLabel = canUseLlamaChat
    ? currentName
    : askAiChatModelSetupRequiredLabel();
  const chipAlert = !canUseLlamaChat && unsolvedHighlight;

  useEffect(() => {
    if (canUseLlamaChat) setUnsolvedHighlight(false);
  }, [canUseLlamaChat, setUnsolvedHighlight]);
  const llamaChat = useLlamaChat();
  const {
    downloadedModels,
    initializeChatModel,
    isDownloading,
    isInitializingChat,
    currentModelId,
    downloadProgress,
    activeDownloadModelId,
    releaseChat,
  } = llamaChat;
  const otherModelsSection = useAskAiOtherModelsSection();
  const chatDownloaded = hasDownloadedEngineModel(
    downloadedModels,
    Object.keys(CHAT_MODELS)
  );
  const chatStatus = settingsAiEngineRowStatus(
    chatDownloaded,
    aiInitModes.llamaChat
  );

  const handleChatInitialize = useCallback(
    async (modelKey: string) => {
      if (llamaChat.isDownloading || llamaChat.isInitializingChat) return;
      try {
        if (llamaChat.downloadedModels[modelKey]) {
          await llamaChat.initializeChatModel(modelKey);
        } else {
          await llamaChat.downloadModel(modelKey);
        }
      } catch {
        openModal({
          modalName: "DELETE_MODEL_ERROR",
          aboveBottomSheet: true,
          onConfirm: () => closeModal(),
        });
      }
    },
    [llamaChat, openModal, closeModal]
  );

  const handleChatDelete = useCallback(
    (modelKey: string) => {
      openModal({
        modalName: "DELETE_MODEL_ACTION",
        aboveBottomSheet: true,
        onConfirm: () => {
          llamaChat.deleteModel(modelKey);
          closeModal();
        },
        onCancel: () => closeModal(),
      });
    },
    [llamaChat, openModal, closeModal]
  );

  return (
    <BottomSheet>
      <BottomSheetOpenTrigger
        hitSlop={8}
        disabled={disabled}
        pointerEvents={disabled ? "none" : "auto"}
        accessibilityRole="button"
        accessibilityState={{ disabled }}
        accessibilityLabel={askAiChatModelSelectAccessibilityLabel(
          chipLabel as string
        )}
        style={{
          alignSelf: "flex-start",
          flexDirection: "row",
          alignItems: "flex-end",
          gap: 3,
          ...(plain
            ? {}
            : {
                borderWidth: 1,
                borderColor: hsl("border", colorScheme),
                borderRadius: 8,
                paddingHorizontal: 8,
                paddingVertical: 3,
              }),
        }}
      >
        <SetupChipLabel alert={chipAlert}>{chipLabel}</SetupChipLabel>
        <Icon
          name="chevron-up"
          size={11}
          color={chipAlert ? "foreground-errors" : "muted-foreground"}
        />
      </BottomSheetOpenTrigger>
      <BottomSheetContent
        style={{ zIndex: 100 }}
        enablePanDownToClose
        enableContentPanningGesture={false}
        enableDynamicSizing={false}
        snapPoints={["100%"]}
      >
        <BottomSheetView className="h-full flex-1 gap-4 bg-background px-4 pb-6 pt-4">
          <BottomSheetHeader className="bg-background">
            <Typography variant="h3" className="pb-1 text-foreground">
              {askAiChatModelSheetTitle()}
            </Typography>
          </BottomSheetHeader>
          <BottomSheetScrollView className="min-h-0 flex-1">
            <ChatModelsHeader
              status={
                chatDownloaded ? chatStatus.status : askAiSetupRequiredLabel()
              }
              statusTone={chatStatus.statusTone}
              chevronColor={
                canUseLlamaChat
                  ? askAiSetupToneColor("green", colorScheme)
                  : askAiImportanceColor("required", colorScheme)
              }
            >
              <LlamaChatSettingsContent
                currentModelId={currentModelId}
                defaultModelId={llamaChatPreference}
                defaultModelLabel={currentName}
                isDownloading={isDownloading}
                activeDownloadModelId={activeDownloadModelId}
                isInitializingChat={isInitializingChat}
                downloadProgress={downloadProgress}
                downloadedModels={downloadedModels}
                onInitialize={handleChatInitialize}
                onSetDefault={(modelKey) => {
                  if (!downloadedModels[modelKey]) return;
                  setLlamaChatModel(modelKey as ChatModelKey);
                }}
                onRelease={releaseChat}
                onDelete={handleChatDelete}
              />
            </ChatModelsHeader>
            {MODEL_ENTRIES.map(([key, model]) => (
              <ChatModelRow
                key={key}
                modelKey={key}
                name={model.name}
                isLocal={Boolean(downloadedModels[key])}
                isBusy={isDownloading || isInitializingChat}
                onSelect={(next) => {
                  void initializeChatModel(next);
                }}
              />
            ))}
            {otherModelsSection}
          </BottomSheetScrollView>
        </BottomSheetView>
      </BottomSheetContent>
    </BottomSheet>
  );
};

const ChatModelsHeader = ({
  status,
  statusTone,
  chevronColor,
  children,
}: {
  status: React.ReactNode;
  statusTone: AiEngineStatusTone;
  chevronColor: string;
  children: React.ReactNode;
}) => {
  const { colorScheme } = useColorScheme();

  return (
    <View className="mb-1 flex-row items-center justify-between gap-3 px-2 pb-2">
      <View className="min-w-0 flex-1">
        <Typography
          variant="span"
          style={{
            color: hsl("muted-foreground", colorScheme),
            fontSize: 12,
            lineHeight: 16,
            fontFamily: "QuicksandBold",
          }}
        >
          {askAiChatModelsSectionLabel()}
        </Typography>
        <Typography
          variant="span"
          style={{
            color: settingsAiEngineStatusColor(statusTone, colorScheme),
            fontSize: 12,
            lineHeight: 16,
            marginTop: 2,
          }}
        >
          {status}
        </Typography>
      </View>
      <BottomSheet>
        <BottomSheetOpenTrigger
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={askAiChatModelsSettingsAccessibilityLabel()}
        >
          <Icon name="chevron-right" size={20} hslColor={chevronColor} />
        </BottomSheetOpenTrigger>
        <BottomSheetContent
          stackBehavior="push"
          enableDynamicSizing={false}
          snapPoints={["88%"]}
          backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
        >
          <BottomSheetHeader className="bg-background">
            <Typography variant="h3" padding={false}>
              {askAiChatModelsSectionLabel()}
            </Typography>
          </BottomSheetHeader>
          <BottomSheetScrollView
            className="bg-background px-4"
            contentContainerStyle={{ paddingBottom: 40, gap: 8 }}
          >
            {children}
          </BottomSheetScrollView>
        </BottomSheetContent>
      </BottomSheet>
    </View>
  );
};

const ChatModelRow = ({
  modelKey,
  name,
  isLocal,
  isBusy,
  onSelect,
}: {
  modelKey: ChatModelKey;
  name: string;
  isLocal: boolean;
  isBusy: boolean;
  onSelect: (modelKey: ChatModelKey) => void;
}) => {
  const { colorScheme } = useColorScheme();
  const { dismiss } = useBottomSheetModal();
  const selected = useAISettingsPreferences((state) => state.llamaChat);
  const setLlamaChatModel = useAISettingsPreferences(
    (state) => state.setLlamaChatModel
  );
  const isSelected = selected === modelKey;
  const canSelect = isLocal && !isBusy;
  const titleColor = isLocal
    ? hsl("foreground", colorScheme)
    : hsl("muted-foreground", colorScheme);

  return (
    <Pressable
      className={cn(
        "w-full rounded-lg px-2 py-3",
        isSelected && isLocal && "bg-border"
      )}
      style={!isLocal ? { opacity: 0.55 } : undefined}
      disabled={!canSelect}
      onPress={() => {
        if (!canSelect) return;
        setLlamaChatModel(modelKey);
        onSelect(modelKey);
        dismiss();
      }}
      accessibilityRole="button"
      accessibilityState={{ selected: isSelected, disabled: !canSelect }}
    >
      <View className="flex-row items-center justify-between gap-3">
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <Icon
            name={isLocal ? "hard-drive" : "download"}
            size={18}
            color={isLocal ? "foreground" : "muted-foreground"}
          />
          <View className="min-w-0 flex-1">
            <Typography numberOfLines={1} style={{ color: titleColor }}>
              {name}
            </Typography>
            <Typography
              variant="span"
              style={{
                color: hsl("muted-foreground", colorScheme),
                fontSize: 12,
                lineHeight: 16,
              }}
            >
              {isLocal
                ? settingsAiProviderLocal()
                : settingsAiProviderLocalDownloadRequired()}
            </Typography>
          </View>
        </View>
        {isSelected && isLocal ? <Check className="text-foreground" /> : null}
      </View>
    </Pressable>
  );
};

const CHIP_ENABLE_MS = 520;

export const AskAiComposerModelBar = () => {
  const { colorScheme } = useColorScheme();
  const setTargetNode = useAskAiSetupStore((state) => state.setTargetNode);
  const flareNonce = useAskAiSetupStore((state) => state.flareNonce);
  const setupExpanded = useAskAiSetupStore((state) => state.expanded);
  const locked = setupExpanded;
  const [chipSize, setChipSize] = useState({ width: 0, height: 0 });
  const enableProgress = useSharedValue(locked ? 0 : 1);

  useEffect(() => {
    enableProgress.value = withTiming(locked ? 0 : 1, {
      duration: locked ? 160 : CHIP_ENABLE_MS,
    });
  }, [enableProgress, locked]);

  const chipStyle = useAnimatedStyle(() => ({
    opacity: 0.38 + enableProgress.value * 0.62,
  }));

  return (
    <View
      ref={(node) => {
        if (useAskAiSetupStore.getState().targetNode !== node) {
          setTargetNode(node);
        }
      }}
      collapsable={false}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout;
        setChipSize((current) =>
          current.width === width && current.height === height
            ? current
            : { width, height }
        );
      }}
      style={{
        alignSelf: "flex-start",
        overflow: "visible",
      }}
    >
      <Animated.View
        pointerEvents={locked ? "none" : "auto"}
        style={[
          {
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: hsl("border", colorScheme),
            borderRadius: 8,
            backgroundColor: "transparent",
            paddingHorizontal: 8,
            paddingVertical: 3,
          },
          chipStyle,
        ]}
      >
        <AskAiChatModelSelect plain disabled={locked} />
      </Animated.View>
      <AskAiModelChipFlare
        nonce={flareNonce}
        width={chipSize.width}
        height={chipSize.height}
      />
    </View>
  );
};
