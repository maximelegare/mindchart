import React from "react";
import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import type { AskAiMatchLevel } from "../utils/rankRetrieveMatches";

export const ASK_AI_MATCH_CHIP_COLORS: Record<
  AskAiMatchLevel,
  { background: string; highlight: string; foreground: string }
> = {
  high: {
    background: "hsla(142, 52%, 42%, 0.18)",
    highlight: "hsla(142, 52%, 42%, 0.09)",
    foreground: "#2F9E44",
  },
  medium: {
    background: "hsla(32, 95%, 48%, 0.2)",
    highlight: "hsla(32, 95%, 48%, 0.1)",
    foreground: "#E67700",
  },
  far: {
    background: "hsla(4, 80%, 52%, 0.16)",
    highlight: "hsla(4, 80%, 52%, 0.08)",
    foreground: "#E03131",
  },
};

export const AskAiMatchChip = ({
  level,
  percent,
}: {
  level: AskAiMatchLevel;
  percent: number;
}) => {
  const colors = ASK_AI_MATCH_CHIP_COLORS[level];
  return (
    <View
      className="rounded-full px-2 py-0.5"
      style={{ backgroundColor: colors.background }}
    >
      <Typography
        variant="span"
        padding={false}
        style={{
          color: colors.foreground,
          fontFamily: "QuicksandBold",
          fontSize: 11,
          lineHeight: 14,
          includeFontPadding: false,
        }}
      >
        {`${percent}%`}
      </Typography>
    </View>
  );
};
