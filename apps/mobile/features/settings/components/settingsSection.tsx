import React from "react";
import { View } from "react-native";
import List from "@/components/ui/list";
import { Typography } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { LOGO_CHART_COLOR } from "@/components/ui/logo";

type SettingsSectionProps = {
  title: React.ReactNode;
  icon?: IconName;
  children: React.ReactNode;
  listVariant?: "grouped" | "plain";
  showDivider?: boolean;
};

export function SettingsSection({
  title,
  icon,
  children,
  listVariant = "grouped",
  showDivider = true,
}: SettingsSectionProps) {
  const { colorScheme } = useColorScheme();
  const dividerColor = hsl("border", colorScheme).replace(
    /^hsl\((.+)\)$/,
    "hsla($1, 0.45)"
  );

  return (
    <View
      className="gap-2"
      style={
        showDivider
          ? {
              borderBottomWidth: 1,
              borderBottomColor: dividerColor,
              paddingBottom: 12,
            }
          : undefined
      }
    >
      <View
        className="flex-row items-center gap-2"
        style={{ paddingHorizontal: 4 }}
      >
        {icon ? (
          <Icon name={icon} hslColor={LOGO_CHART_COLOR} size={22} />
        ) : null}
        <Typography
          variant="h3"
          padding={false}
          style={{ color: LOGO_CHART_COLOR }}
        >
          {title}
        </Typography>
      </View>
      <List variant={listVariant}>{children}</List>
    </View>
  );
}
