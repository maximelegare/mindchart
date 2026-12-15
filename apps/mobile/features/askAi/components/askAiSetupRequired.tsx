import React from "react";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAskAiEngineSheets } from "../hooks/useAskAiEngineSheets";
import { askAiSetupToneColor } from "../utils/askAiSetupStatus";
import {
  askAiSetupChatLabel,
  askAiSetupDecisionLabel,
  askAiSetupEmbeddingsLabel,
  askAiSetupHighlyRecommendedLabel,
  askAiSetupMinimizeAccessibilityLabel,
  askAiSetupOptionalLabel,
  askAiSetupRequiredLabel,
  askAiSetupRequiredMessage,
  askAiSetupToolsLabel,
  askAiSetupWhisperLabel,
} from "../labels/askAiLabels";

export const SETUP_CARD_RADIUS = 16;

type Importance = "required" | "recommended" | "optional";

type SetupRow = {
  key: "chat" | "decision" | "embeddings" | "tools" | "whisper";
  importance: Importance;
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

function importanceColor(
  importance: Importance,
  colorScheme: "light" | "dark"
) {
  if (importance === "required") return askAiSetupToneColor("red", colorScheme);
  if (importance === "recommended") {
    return askAiSetupToneColor("orange", colorScheme);
  }
  return hsl("muted-foreground", colorScheme);
}

export const AskAiSetupRequired = ({
  onMinimize,
}: {
  onMinimize: () => void;
}) => {
  const { colorScheme } = useColorScheme();
  const engines = useAskAiEngineSheets();
  const borderColor = hsl("border", colorScheme);
  const headerColor = hsl("muted", colorScheme);
  const headerRadius = SETUP_CARD_RADIUS - 1;

  return (
    <View
      className="w-full"
      style={{
        borderWidth: 1,
        borderColor,
        borderRadius: SETUP_CARD_RADIUS,
      }}
    >
      <View
        className="flex-row items-start gap-3 px-4 pb-4 pt-4"
        style={{
          backgroundColor: headerColor,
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
        <Pressable
          onPress={onMinimize}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={askAiSetupMinimizeAccessibilityLabel()}
          className="items-center justify-center p-1"
        >
          <Icon name="circle-x" size={22} color="muted-foreground" />
        </Pressable>
      </View>
      {SETUP_ROWS.map((row, index) => {
        const engine = engines[row.key];
        const accentColor = importanceColor(row.importance, colorScheme);
        return (
          <SettingsSheetRow
            key={row.key}
            label={row.label()}
            subtitle={row.importanceLabel()}
            subtitleColor={accentColor}
            chevronColor={accentColor}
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
    </View>
  );
};
