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
  /** Pale grey line under the title listing options on that page. */
  description?: React.ReactNode;
  showChevron?: boolean;
  statusTone?: "default" | "success" | "warning";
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
  description,
  showChevron = true,
  statusTone = "default",
}: SettingsSectionProps) {
  const { colorScheme } = useColorScheme();
  const dividerColor = hsl("border", colorScheme).replace(
    /^hsl\((.+)\)$/,
    "hsla($1, 0.45)"
  );

  const titleColor = onPress ? "#FFFFFF" : LOGO_CHART_COLOR;
  const warning = statusTone === "warning";
  const success = statusTone === "success";
  const chevronColor = warning
    ? "foreground-errors"
    : success
      ? "primary"
      : "muted-foreground";
  const chevron = showChevron ? (
    <Icon name="chevron-right" color={chevronColor} size={20} />
  ) : null;

  const titleRow = (
    <View
      className="flex-row items-center gap-2 flex-1"
      style={{ paddingHorizontal: 4 }}
    >
      {icon ? (
        <Icon name={icon} hslColor={titleColor} size={onPress ? 18 : 22} />
      ) : null}
      <View className="flex-1">
        <Typography
          variant={onPress ? "h4" : "h3"}
          padding={false}
          style={{ color: titleColor }}
        >
          {title}
        </Typography>
        {description != null ? (
          <Typography
            variant="small"
            padding={false}
            numberOfLines={1}
            style={{
              color: hsl("muted-foreground", colorScheme),
              fontSize: 12,
              marginTop: 2,
            }}
          >
            {description}
          </Typography>
        ) : null}
      </View>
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
              ...(!onPress ? { paddingTop: 12 } : null),
            }
          : null),
        ...(showDivider
          ? {
              borderBottomWidth: 1,
              borderBottomColor: dividerColor,
              ...(!onPress ? { paddingBottom: 12 } : null),
            }
          : null),
      }}
    >
      {onPress ? (
        <Pressable
          onPress={onPress}
          className="flex-row items-center w-full"
          style={{ paddingVertical: 12 }}
          accessibilityRole="button"
        >
          {titleRow}
          {value != null ? (
            <Typography
              variant="p"
              padding={false}
              style={{
                fontSize: 14,
                color: warning
                  ? hsl("foreground-errors", colorScheme)
                  : hsl("muted-foreground", colorScheme),
                marginRight: showChevron ? 6 : 4,
              }}
            >
              {value}
            </Typography>
          ) : null}
          {chevron}
        </Pressable>
      ) : (
        titleRow
      )}
      {children ? <List variant={listVariant}>{children}</List> : null}
    </View>
  );
}
