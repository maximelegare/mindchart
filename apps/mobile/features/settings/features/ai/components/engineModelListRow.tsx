import React, { type ReactNode } from "react";
import { Pressable, View, type ViewStyle } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  SettingsAiDefaultModelLabel,
  SettingsAiRecommendedModelLabel,
} from "@/features/settings/features/ai/labels/settingsAiLabels";

const UNDOWNLOADED_NAME_COLOR = {
  light: "hsla(150, 8%, 28%, 1)",
  dark: "hsla(0, 0%, 32%, 1)",
};

export function EngineModelListRow({
  name,
  sizeLabel,
  isDownloaded,
  isDefault,
  isRecommended = false,
  isLoaded,
  isLast,
  divider,
  onSelectDefault,
  children,
}: {
  name: ReactNode;
  sizeLabel: ReactNode;
  isDownloaded: boolean;
  isDefault: boolean;
  isRecommended?: boolean;
  isLoaded: boolean;
  isLast: boolean;
  divider: ViewStyle;
  onSelectDefault: () => void;
  children: ReactNode;
}) {
  const { colorScheme } = useColorScheme();
  const nameColor = !isDownloaded
    ? UNDOWNLOADED_NAME_COLOR[colorScheme === "dark" ? "dark" : "light"]
    : isDefault && isLoaded
      ? hsl("primary", colorScheme)
      : hsl("foreground", colorScheme);

  return (
    <View
      className="py-3 flex-row items-center"
      style={!isLast ? divider : undefined}
    >
      <Pressable
        onPress={isDownloaded ? onSelectDefault : undefined}
        disabled={!isDownloaded}
        accessibilityRole="button"
        className="flex-1 pr-3"
      >
        {isRecommended ? (
          <Typography
            variant="h4"
            padding={false}
            style={{
              fontSize: 11,
              lineHeight: 14,
              marginBottom: 2,
              color: hsl("primary", colorScheme).replace(
                /^hsl\((.+)\)$/,
                "hsla($1, 0.72)"
              ),
            }}
          >
            <SettingsAiRecommendedModelLabel />
          </Typography>
        ) : isDefault && isDownloaded ? (
          <Typography
            variant="h4"
            padding={false}
            style={{
              fontSize: 11,
              lineHeight: 14,
              marginBottom: 2,
              color: hsl("primary", colorScheme),
            }}
          >
            <SettingsAiDefaultModelLabel />
          </Typography>
        ) : null}
        <View className="flex-row items-center gap-1.5">
          <Typography
            variant="h4"
            padding={false}
            style={{ color: nameColor, flexShrink: 1 }}
          >
            {name}
          </Typography>
          {isDefault && isLoaded ? (
            <Icon name="check" size={14} color="primary" />
          ) : null}
        </View>
        <Typography
          variant="small"
          style={{
            color: !isDownloaded
              ? UNDOWNLOADED_NAME_COLOR[
                  colorScheme === "dark" ? "dark" : "light"
                ]
              : hsl("muted-foreground", colorScheme),
          }}
        >
          {sizeLabel}
        </Typography>
      </Pressable>
      <View className="flex-row items-center gap-2">{children}</View>
    </View>
  );
}
