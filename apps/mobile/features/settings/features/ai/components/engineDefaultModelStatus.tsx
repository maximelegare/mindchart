import React from "react";
import { ActivityIndicator, View } from "react-native";
import { Button } from "@/components/ui";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  SettingsAiActiveContextLabel,
  settingsAiIdleStatus,
  settingsAiUnloadFromRam,
} from "@/features/settings/features/ai/labels/settingsAiLabels";
import { settingsAiDownloadRequired } from "@/features/aiManager";

export function EngineDefaultModelStatus({
  loadedLabel,
  isInitializing,
  onUnload,
  setupRequired = false,
}: {
  loadedLabel: React.ReactNode | null;
  isInitializing: boolean;
  onUnload: () => void;
  setupRequired?: boolean;
}) {
  const { colorScheme } = useColorScheme();

  if (setupRequired) {
    return (
      <View className="py-2">
        <Typography
          variant="h3"
          padding
          style={{ color: hsl("foreground-errors", colorScheme) }}
        >
          {settingsAiDownloadRequired()}
        </Typography>
      </View>
    );
  }

  return (
    <View className="py-2 flex-row items-center">
      <View className="flex-1">
        <Typography
          variant="h4"
          style={{
            fontSize: 12,
            color: hsl("muted-foreground", colorScheme),
          }}
        >
          <SettingsAiActiveContextLabel />
        </Typography>
        <Typography variant="h3" padding>
          {loadedLabel ?? settingsAiIdleStatus()}
        </Typography>
      </View>
      {isInitializing ? (
        <ActivityIndicator color={hsl("foreground", colorScheme)} />
      ) : loadedLabel ? (
        <Button onPress={onUnload} variant="destructive" size="sm">
          <Typography>{settingsAiUnloadFromRam()}</Typography>
        </Button>
      ) : null}
    </View>
  );
}
