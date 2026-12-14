import React from "react";
import { ScrollView, View } from "react-native";
import { Card } from "@/components/ui/card";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAskAiEngineSheets } from "../hooks/useAskAiEngineSheets";
import {
  askAiSetupChatLabel,
  askAiSetupDecisionLabel,
  askAiSetupEmbeddingsLabel,
  askAiSetupHighlyRecommendedLabel,
  askAiSetupOptionalLabel,
  askAiSetupRequiredLabel,
  askAiSetupRequiredMessage,
  askAiSetupToolsLabel,
  askAiSetupWhisperLabel,
} from "../labels/askAiLabels";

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
  if (importance === "required") {
    return hsl("foreground-errors", colorScheme);
  }
  if (importance === "recommended") {
    return colorScheme === "dark" ? "hsl(32, 90%, 62%)" : "hsl(28, 85%, 46%)";
  }
  return hsl("muted-foreground", colorScheme);
}

export const AskAiSetupRequired = () => {
  const { colorScheme } = useColorScheme();
  const engines = useAskAiEngineSheets();
  const borderColor = hsl("border", colorScheme);

  return (
    <ScrollView
      className="flex-1"
      contentContainerStyle={{
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: LAYOUT_SIZES.TAB_BAR_HEIGHT + 24,
      }}
      keyboardShouldPersistTaps="handled"
    >
      <Card className="w-full overflow-hidden rounded-3xl">
        <View
          className="flex-row items-start gap-3 px-5 pb-4 pt-5"
          style={{
            borderBottomWidth: 1,
            borderBottomColor: borderColor,
          }}
        >
          <Icon name="sparkles" size={20} color="foreground" />
          <Typography className="flex-1 text-foreground">
            {askAiSetupRequiredMessage()}
          </Typography>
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
      </Card>
    </ScrollView>
  );
};
