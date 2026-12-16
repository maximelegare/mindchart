import React from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import { useAskAiEngineSheets } from "../hooks/useAskAiEngineSheets";
import {
  askAiOtherModelDecisionLabel,
  askAiOtherModelEmbeddingsLabel,
  askAiOtherModelSpeechToTextLabel,
  askAiOtherModelToolsDispatcherLabel,
  askAiOtherModelsSectionLabel,
  askAiSetupHighlyRecommendedLabel,
  askAiSetupOptionalLabel,
} from "../labels/askAiLabels";
import {
  askAiImportanceColor,
  askAiSetupToneColor,
  type AskAiEngineImportance,
} from "../utils/askAiSetupStatus";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";

type OtherModelRow = {
  key: "decision" | "tools" | "whisper" | "embeddings";
  importance: AskAiEngineImportance;
  label: () => ReturnType<typeof askAiOtherModelDecisionLabel>;
  importanceLabel: () => ReturnType<typeof askAiSetupHighlyRecommendedLabel>;
};

const OTHER_MODEL_ROWS: OtherModelRow[] = [
  {
    key: "decision",
    importance: "recommended",
    label: askAiOtherModelDecisionLabel,
    importanceLabel: askAiSetupHighlyRecommendedLabel,
  },
  {
    key: "embeddings",
    importance: "recommended",
    label: askAiOtherModelEmbeddingsLabel,
    importanceLabel: askAiSetupHighlyRecommendedLabel,
  },
  {
    key: "tools",
    importance: "optional",
    label: askAiOtherModelToolsDispatcherLabel,
    importanceLabel: askAiSetupOptionalLabel,
  },
  {
    key: "whisper",
    importance: "optional",
    label: askAiOtherModelSpeechToTextLabel,
    importanceLabel: askAiSetupOptionalLabel,
  },
];

/** Call from the non-portaled parent so llama/whisper hooks stay inside their providers. */
export function useAskAiOtherModelsSection() {
  const { colorScheme } = useColorScheme();
  const engines = useAskAiEngineSheets();

  return (
    <View
      className="mt-4 pt-4"
      style={{
        borderTopWidth: 1,
        borderTopColor: hsl("border", colorScheme),
      }}
    >
      <Typography
        variant="span"
        style={{
          paddingHorizontal: 8,
          paddingBottom: 8,
          color: hsl("muted-foreground", colorScheme),
          fontSize: 12,
          lineHeight: 16,
          fontFamily: "QuicksandBold",
        }}
      >
        {askAiOtherModelsSectionLabel()}
      </Typography>

      {OTHER_MODEL_ROWS.map((row, index) => {
        const engine = engines[row.key];
        const importanceColor = askAiImportanceColor(
          row.importance,
          colorScheme
        );
        return (
          <SettingsSheetRow
            key={row.key}
            label={row.label()}
            subtitle={
              engine.downloaded ? engine.modelLabel : row.importanceLabel()
            }
            subtitleColor={engine.downloaded ? undefined : importanceColor}
            subtitleLoaded={engine.downloaded && engine.subtitleLoaded}
            status={engine.status}
            statusTone={engine.downloaded ? engine.statusTone : "default"}
            chevronColor={
              engine.ready
                ? askAiSetupToneColor("green", colorScheme)
                : importanceColor
            }
            sheetTitle={row.label()}
            surface="none"
            className="px-2"
            borderBottom={index < OTHER_MODEL_ROWS.length - 1}
          >
            {engine.content}
          </SettingsSheetRow>
        );
      })}
    </View>
  );
}
