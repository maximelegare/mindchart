import React from "react";
import { View } from "react-native";
import ListItem from "@/components/ui/list-item";
import { Typography } from "@/components/ui/typography";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetScrollView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { Icon } from "@/components/ui/icons/icon";

type SettingsSheetRowProps = {
  label: React.ReactNode;
  /** Trailing value (e.g. "Local") when not using subtitle/status stack. */
  value?: React.ReactNode;
  /** Small line under the label (model / workspace name). */
  subtitle?: React.ReactNode;
  /** Override subtitle color (defaults to muted, or primary when loaded). */
  subtitleColor?: string;
  /** Green subtitle + check when the default model is loaded. */
  subtitleLoaded?: boolean;
  /** Status line under the subtitle (Loaded / Setup / Enabled). */
  status?: React.ReactNode;
  /** Controls status styling without relying on English status text. */
  statusTone?: "default" | "success" | "warning";
  /** Force red chevron (e.g. Recovery passphrase). */
  dangerChevron?: boolean;
  /** Override chevron color (raw HSL). */
  chevronColor?: string;
  chevronPosition?: "left" | "right";
  sheetTitle: React.ReactNode;
  /** Sheet height snap points. Defaults to 88%. */
  snapPoints?: Array<string | number>;
  borderTop?: boolean;
  borderBottom?: boolean;
  children: React.ReactNode;
  /** Injected by `List` for first/last row rounding. */
  className?: string;
  /** Injected by plain `List`. */
  surface?: "card" | "none";
};

/** List row that opens a bottom sheet. Pass sheet body as children (already wired with props). */
export function SettingsSheetRow({
  label,
  value,
  subtitle,
  subtitleColor,
  subtitleLoaded = false,
  status,
  statusTone = "default",
  dangerChevron = false,
  chevronColor,
  chevronPosition = "right",
  sheetTitle,
  snapPoints = ["88%"],
  borderTop = false,
  borderBottom = true,
  children,
  className,
  surface,
}: SettingsSheetRowProps) {
  const { colorScheme } = useColorScheme();
  const showMeta = subtitle != null || status != null;
  const attention = statusTone === "warning";
  const success = statusTone === "success";
  const dangerColor = hsl("foreground-errors", colorScheme);
  const redChevron = dangerChevron || attention;
  const chevron = (
    <Icon
      name="chevron-right"
      color={
        redChevron
          ? "foreground-errors"
          : showMeta
            ? "primary"
            : "muted-foreground"
      }
      hslColor={chevronColor}
      size={20}
    />
  );

  return (
    <BottomSheet>
      <BottomSheetOpenTrigger asChild>
        <ListItem
          className={className}
          surface={surface}
          label={label}
          borderTop={borderTop}
          borderBottom={borderBottom}
          noChevron
          itemLeft={chevronPosition === "left" ? () => chevron : undefined}
          description={
            showMeta ? (
              <View className="gap-0.5 mt-0.5">
                {subtitle ? (
                  <View className="flex-row items-center gap-1">
                    <Typography
                      variant="small"
                      style={{
                        color: subtitleLoaded
                          ? hsl("primary", colorScheme)
                          : (subtitleColor ??
                            hsl("muted-foreground", colorScheme)),
                      }}
                    >
                      {subtitle}
                    </Typography>
                    {subtitleLoaded ? (
                      <Icon name="check" size={12} color="primary" />
                    ) : null}
                  </View>
                ) : null}
                {status ? (
                  <Typography
                    variant="small"
                    style={{
                      color: attention
                        ? dangerColor
                        : success
                          ? hsl("primary", colorScheme)
                          : hsl("muted-foreground", colorScheme),
                    }}
                  >
                    {status}
                  </Typography>
                ) : null}
              </View>
            ) : undefined
          }
          itemRight={() => (
            <View className="flex-row items-center gap-1.5">
              {!showMeta && value ? (
                <Typography
                  variant="p"
                  style={{
                    fontSize: 14,
                    color: hsl("muted-foreground", colorScheme),
                  }}
                >
                  {value}
                </Typography>
              ) : null}
              {chevronPosition === "right" ? chevron : null}
            </View>
          )}
        />
      </BottomSheetOpenTrigger>
      <BottomSheetContent
        stackBehavior="push"
        enableDynamicSizing={false}
        snapPoints={snapPoints}
        backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
      >
        <BottomSheetHeader className="bg-background">
          <Typography variant="h3" padding={false}>
            {sheetTitle}
          </Typography>
        </BottomSheetHeader>
        <BottomSheetScrollView
          className="bg-background px-4"
          contentContainerStyle={{ paddingBottom: 40, gap: 8 }}
        >
          {children}
        </BottomSheetScrollView>
      </BottomSheetContent>
    </BottomSheet>
  );
}
