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

export function EngineDefaultModelStatus({
  loadedLabel,
  isInitializing,
  onUnload,
}: {
  loadedLabel: React.ReactNode | null;
  isInitializing: boolean;
  onUnload: () => void;
}) {
  const { colorScheme } = useColorScheme();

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
