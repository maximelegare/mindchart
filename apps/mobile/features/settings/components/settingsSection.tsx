import React from "react";
import { Pressable, View } from "react-native";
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
  children?: React.ReactNode;
  listVariant?: "grouped" | "plain";
  showDivider?: boolean;
  showTopDivider?: boolean;
  onPress?: () => void;
  /** Trailing value on the title row (e.g. current language). */
  value?: React.ReactNode;
  showChevron?: boolean;
};

export function SettingsSection({
  title,
  icon,
  children,
  listVariant = "grouped",
  showDivider = true,
  showTopDivider = false,
  onPress,
  value,
  showChevron = true,
}: SettingsSectionProps) {
  const { colorScheme } = useColorScheme();
  const dividerColor = hsl("border", colorScheme).replace(
    /^hsl\((.+)\)$/,
    "hsla($1, 0.45)"
  );

  const titleColor = onPress ? "#FFFFFF" : LOGO_CHART_COLOR;
  const titleRow = (
    <View
      className="flex-row items-center gap-2 flex-1"
      style={{ paddingHorizontal: 4 }}
    >
      {icon ? (
        <Icon name={icon} hslColor={titleColor} size={onPress ? 18 : 22} />
      ) : null}
      <Typography
        variant={onPress ? "h4" : "h3"}
        padding={false}
        style={{ color: titleColor }}
      >
        {title}
      </Typography>
    </View>
  );

  return (
    <View
      className={children ? "gap-2" : undefined}
      style={{
        ...(showTopDivider
          ? {
              borderTopWidth: 1,
              borderTopColor: dividerColor,
              paddingTop: 12,
            }
          : null),
        ...(showDivider
          ? {
              borderBottomWidth: 1,
              borderBottomColor: dividerColor,
              paddingBottom: 12,
            }
          : null),
      }}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          className="flex-row items-center"
          accessibilityRole="button"
        >
          {titleRow}
          {value != null ? (
            <Typography
              variant="p"
              padding={false}
              style={{
                fontSize: 14,
                color: hsl("muted-foreground", colorScheme),
                marginRight: showChevron ? 6 : 4,
              }}
            >
              {value}
            </Typography>
          ) : null}
          {showChevron ? (
            <Icon name="chevron-right" color="muted-foreground" size={16} />
          ) : null}
        </Pressable>
      ) : (
        titleRow
      )}
      {children ? <List variant={listVariant}>{children}</List> : null}
    </View>
  );
}
