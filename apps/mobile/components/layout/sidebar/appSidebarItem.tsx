import type { ReactNode } from "react";
import { Pressable, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { cn } from "@/lib/cn";

export type AppSidebarItemProps = {
  icon?: IconName;
  label: ReactNode;
  accessibilityLabel?: string;
  trailing?: ReactNode;
  selected?: boolean;
  onPress?: () => void;
};

export function AppSidebarItem({
  icon,
  label,
  accessibilityLabel,
  trailing,
  selected = false,
  onPress,
}: AppSidebarItemProps) {
  const { colorScheme } = useColorScheme();
  const selectedBg = hsl("muted", colorScheme);
  const pressable = Boolean(onPress);

  return (
    <Pressable
      onPress={onPress}
      disabled={!pressable}
      accessibilityRole={pressable ? "button" : "none"}
      accessibilityState={pressable ? { selected } : undefined}
      accessibilityLabel={
        accessibilityLabel ?? (typeof label === "string" ? label : undefined)
      }
      className={cn(
        "flex-row items-center gap-3 rounded-2xl px-3 py-3",
        pressable && "active:opacity-80"
      )}
      style={{ backgroundColor: selected ? selectedBg : "transparent" }}
    >
      {icon ? (
        <Icon
          name={icon}
          color={selected ? "foreground" : "muted-foreground"}
          size={20}
        />
      ) : null}
      <Typography
        variant="h4"
        padding={false}
        className={cn("flex-1", selected ? "font-semibold" : undefined)}
        numberOfLines={1}
      >
        {label}
      </Typography>
      {trailing ? <View className="shrink-0">{trailing}</View> : null}
    </Pressable>
  );
}
