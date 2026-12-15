import React from "react";
import { View } from "react-native";
import { WHISPER_MODELS } from "@/features/whisper/data/whisperModels";
import { Typography } from "@/components/ui/typography";
import { hsl } from "@/utils/hsl";
import { Button } from "@/components/ui";
import { useColorScheme } from "@/lib/useColorScheme";
import { AiInitModePicker } from "@/features/aiManager";
import {
  SettingsAiAvailableModelsHeading,
  SettingsAiEngineStatusHeading,
  SettingsWhisperEngineDescription,
  settingsAiModelCloudDownloadLabel,
  settingsAiModelDelete,
  settingsAiModelDownload,
  settingsAiModelLoad,
  settingsAiModelLoaded,
  settingsAiModelLocalLabel,
} from "@/features/settings/features/ai/labels/settingsAiLabels";
import { EngineDefaultModelStatus } from "../components/engineDefaultModelStatus";
import { EngineModelListRow } from "../components/engineModelListRow";

export type WhisperSettingsContentProps = {
  currentModelId: string | null;
  defaultModelId: string;
  defaultModelLabel: React.ReactNode;
  isDownloading: boolean;
  isInitializing: boolean;
  downloadProgress: Record<string, number>;
  modelFiles: Record<string, unknown>;
  onInitialize: (modelId: string) => void;
  onSetDefault: (modelId: string) => void;
  onRelease: () => void;
  onDelete: (modelId: string) => void;
};

export function WhisperSettingsContent({
  currentModelId,
  defaultModelId,
  defaultModelLabel,
  isDownloading,
  isInitializing,
  downloadProgress,
  modelFiles,
  onInitialize,
  onSetDefault,
  onRelease,
  onDelete,
}: WhisperSettingsContentProps) {
  const { colorScheme } = useColorScheme();
  const divider = {
    borderBottomWidth: 1,
    borderBottomColor: hsl("border", colorScheme),
  };
  const hasDownloadedModel = Object.values(modelFiles).some(Boolean);

  return (
    <View className="py-2">
      <View className="pb-4" style={divider}>
        <Typography padding>
          <SettingsWhisperEngineDescription />
        </Typography>
      </View>

      <AiInitModePicker engine="whisper" enabled={hasDownloadedModel} />

      <View className="py-4" style={divider}>
        <Typography
          variant="h4"
          padding
          style={{ color: hsl("muted-foreground", colorScheme) }}
        >
          <SettingsAiEngineStatusHeading />
        </Typography>
        <EngineDefaultModelStatus
          loadedLabel={
            currentModelId
              ? (WHISPER_MODELS.find((m) => m.id === currentModelId)?.label ??
                defaultModelLabel)
              : null
          }
          isInitializing={isInitializing}
          onUnload={onRelease}
          setupRequired={!hasDownloadedModel}
        />
      </View>

      <View className="pt-4">
        <Typography
          variant="h4"
          padding
          style={{ color: hsl("muted-foreground", colorScheme) }}
        >
          <SettingsAiAvailableModelsHeading />
        </Typography>
        <View className="flex-col">
          {WHISPER_MODELS.map((model, index) => {
            const isDownloaded = !!modelFiles[model.id];
            const isActive = currentModelId === model.id;
            const progress = downloadProgress[model.id] || 0;
            const downloadingThis =
              isDownloading && progress > 0 && progress < 1;
            const isLast = index === WHISPER_MODELS.length - 1;

            return (
              <EngineModelListRow
                key={model.id}
                name={model.label}
                sizeLabel={
                  isDownloaded
                    ? settingsAiModelLocalLabel(model.size)
                    : settingsAiModelCloudDownloadLabel(model.size)
                }
                isDownloaded={isDownloaded}
                isDefault={defaultModelId === model.id}
                isRecommended={Boolean(model.recommended)}
                isLoaded={isActive}
                isLast={isLast}
                divider={divider}
                onSelectDefault={() => onSetDefault(model.id)}
              >
                {isDownloaded && !isActive && !isInitializing && (
                  <Button
                    onPress={() => onDelete(model.id)}
                    variant="ghost"
                    size="sm"
                  >
                    <Typography
                      style={{ color: hsl("muted-foreground", colorScheme) }}
                    >
                      {settingsAiModelDelete()}
                    </Typography>
                  </Button>
                )}

                <Button
                  onPress={() => onInitialize(model.id)}
                  disabled={isDownloading || isInitializing || isActive}
                  variant={isActive ? "outline" : "default"}
                  size="sm"
                  style={
                    isActive
                      ? {
                          backgroundColor: "transparent",
                          borderColor: hsl("border", colorScheme),
                        }
                      : {
                          backgroundColor: hsl("primary", colorScheme),
                          borderColor: hsl("primary", colorScheme),
                        }
                  }
                >
                  {downloadingThis ? (
                    <Typography
                      style={{
                        color: hsl("primary-foreground", colorScheme),
                      }}
                    >
                      {(progress * 100).toFixed(0)}%
                    </Typography>
                  ) : (
                    <Typography
                      style={{
                        color: isActive
                          ? hsl("muted-foreground", colorScheme)
                          : hsl("primary-foreground", colorScheme),
                      }}
                    >
                      {isDownloaded
                        ? isActive
                          ? settingsAiModelLoaded()
                          : settingsAiModelLoad()
                        : settingsAiModelDownload()}
                    </Typography>
                  )}
                </Button>
              </EngineModelListRow>
            );
          })}
        </View>
      </View>
    </View>
  );
}
