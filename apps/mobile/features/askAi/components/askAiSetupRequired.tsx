import React from "react";
import { View } from "react-native";
import { PressableScale } from "pressto";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAskAiEngineSheets } from "../hooks/useAskAiEngineSheets";
import {
  askAiImportanceColor,
  askAiSetupToneColor,
  type AskAiEngineImportance,
} from "../utils/askAiSetupStatus";
import {
  askAiSetupChatLabel,
  askAiSetupCloseLabel,
  askAiSetupDecisionLabel,
  askAiSetupEmbeddingsLabel,
  askAiSetupHighlyRecommendedLabel,
  askAiSetupOptionalLabel,
  askAiSetupRequiredLabel,
  askAiSetupRequiredMessage,
  askAiSetupToolsLabel,
  askAiSetupWhisperLabel,
} from "../labels/askAiLabels";

export const SETUP_CARD_RADIUS = 16;

type SetupRow = {
  key: "chat" | "decision" | "embeddings" | "tools" | "whisper";
  importance: AskAiEngineImportance;
  label: () => ReturnType<typeof askAiSetupChatLabel>;
  importanceLabel: () => ReturnType<typeof askAiSetupRequiredLabel>;
};

const SETUP_ROWS: SetupRow[] = [
  {
    key: "chat",
    importance: "required",
    label: askAiSetupChatLabel,
    importanceLabel: askAiSetupRequiredLabel,
  },
  {
    key: "decision",
    importance: "recommended",
    label: askAiSetupDecisionLabel,
    importanceLabel: askAiSetupHighlyRecommendedLabel,
  },
  {
    key: "embeddings",
    importance: "recommended",
    label: askAiSetupEmbeddingsLabel,
    importanceLabel: askAiSetupHighlyRecommendedLabel,
  },
  {
    key: "tools",
    importance: "optional",
    label: askAiSetupToolsLabel,
    importanceLabel: askAiSetupOptionalLabel,
  },
  {
    key: "whisper",
    importance: "optional",
    label: askAiSetupWhisperLabel,
    importanceLabel: askAiSetupOptionalLabel,
  },
];

export const AskAiSetupRequired = ({
  onMinimize,
}: {
  onMinimize: () => void;
}) => {
  const { colorScheme } = useColorScheme();
  const engines = useAskAiEngineSheets();
  const canClose = engines.chat.ready;
  const borderColor = hsl("border", colorScheme);
  const cardColor = hsl("muted", colorScheme);
  const headerRadius = SETUP_CARD_RADIUS - 1;
  const closeButtonColor =
    colorScheme === "dark" ? "hsl(0, 0%, 24%)" : "hsl(0, 0%, 82%)";
  const closeLabelColor = canClose
    ? hsl("foreground", colorScheme)
    : hsl("muted-foreground", colorScheme);

  return (
    <View
      className="w-full"
      style={{
        backgroundColor: cardColor,
        borderWidth: 1,
        borderColor,
        borderRadius: SETUP_CARD_RADIUS,
      }}
    >
      <View
        className="flex-row items-start gap-3 px-4 pb-4 pt-4"
        style={{
          backgroundColor: cardColor,
          borderBottomWidth: 1,
          borderBottomColor: borderColor,
          borderTopLeftRadius: headerRadius,
          borderTopRightRadius: headerRadius,
        }}
      >
        <View className="min-w-0 flex-1 flex-row items-center gap-3">
          <Icon name="sparkles" size={20} color="foreground" />
          <Typography className="flex-1 text-foreground">
            {askAiSetupRequiredMessage()}
          </Typography>
        </View>
      </View>
      {SETUP_ROWS.map((row, index) => {
        const engine = engines[row.key];
        const accentColor = askAiImportanceColor(row.importance, colorScheme);
        return (
          <SettingsSheetRow
            key={row.key}
            label={row.label()}
            subtitle={
              engine.downloaded ? engine.modelLabel : row.importanceLabel()
            }
            subtitleColor={
              engine.downloaded
                ? hsl("muted-foreground", colorScheme)
                : accentColor
            }
            chevronColor={
              engine.ready
                ? askAiSetupToneColor("green", colorScheme)
                : accentColor
            }
            status={engine.status}
            statusTone={engine.downloaded ? engine.statusTone : "default"}
            sheetTitle={row.label()}
            surface="none"
            className="px-2"
            borderBottom={index < SETUP_ROWS.length - 1}
          >
            {engine.content}
          </SettingsSheetRow>
        );
      })}
      <View
        style={{
          borderTopWidth: 1,
          borderTopColor: borderColor,
          alignItems: "center",
          paddingHorizontal: 16,
          paddingVertical: 12,
        }}
      >
        <PressableScale
          onPress={onMinimize}
          disabled={!canClose}
          accessibilityRole="button"
          accessibilityLabel={askAiSetupCloseLabel()}
          accessibilityState={{ disabled: !canClose }}
          shouldCancelWhenOutside={false}
          style={{
            alignSelf: "center",
            alignItems: "center",
            justifyContent: "center",
            paddingHorizontal: 28,
            paddingVertical: 10,
            borderRadius: 12,
            backgroundColor: closeButtonColor,
            opacity: canClose ? 1 : 0.4,
          }}
        >
          <Typography
            padding={false}
            style={{
              color: closeLabelColor,
              fontFamily: "QuicksandBold",
            }}
          >
            {askAiSetupCloseLabel()}
          </Typography>
        </PressableScale>
      </View>
    </View>
  );
};
