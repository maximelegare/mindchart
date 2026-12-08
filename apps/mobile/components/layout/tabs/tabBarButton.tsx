import { type ReactNode } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { tabIconMap } from "./icons.map";
import { Icon } from "@/components/ui/icons/icon";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { LOGO_CHART_COLOR } from "@/components/ui/logo";
import { LAYOUT_SIZES } from "../constants";
import { TabTypingDots } from "./tabTypingDots";

type TabBarButtonProps = {
  routeName: string;
  onPress: () => void;
  isFocused: boolean;
  label: ReactNode;
  accessibilityLabel: string;
  bottomInset: number;
  typing?: boolean;
  unread?: boolean;
};

export const TabBarButton = ({
  routeName,
  onPress,
  isFocused,
  label,
  accessibilityLabel,
  bottomInset,
  typing = false,
  unread = false,
}: TabBarButtonProps) => {
  const { colorScheme } = useColorScheme();
  const labelColor = isFocused
    ? LOGO_CHART_COLOR
    : hsl("muted-foreground", colorScheme);
  const iconColor = isFocused
    ? LOGO_CHART_COLOR
    : hsl("muted-foreground", colorScheme);

  return (
    <View
      style={[
        styles.tab,
        { height: LAYOUT_SIZES.TAB_BAR_HEIGHT + bottomInset },
      ]}
    >
      <View style={[styles.content, { height: LAYOUT_SIZES.TAB_BAR_HEIGHT }]}>
        <View style={styles.cluster}>
          <View pointerEvents="none" style={styles.iconSlot}>
            <Icon
              name={tabIconMap[routeName]}
              color={isFocused ? "primary" : "muted-foreground"}
              hslColor={isFocused ? LOGO_CHART_COLOR : undefined}
              opacity={isFocused ? 100 : 62}
            />
            {typing ? (
              <View
                pointerEvents="none"
                style={[
                  styles.typingBadge,
                  { backgroundColor: hsl("footer", colorScheme) },
                ]}
              >
                <TabTypingDots color={iconColor} />
              </View>
            ) : null}
            {unread && !typing ? (
              <View
                pointerEvents="none"
                style={[
                  styles.badge,
                  { borderColor: hsl("footer", colorScheme) },
                ]}
              >
                <Typography variant="span" style={styles.badgeText}>
                  +1
                </Typography>
              </View>
            ) : null}
          </View>
          <Typography
            variant="p"
            className="text-xs"
            pointerEvents="none"
            style={{
              color: labelColor,
              fontFamily: "QuicksandRegular",
              opacity: isFocused ? 1 : 0.72,
            }}
          >
            {label}
          </Typography>
          <Pressable
            onPress={onPress}
            hitSlop={{
              top: 8,
              bottom: 12 + bottomInset,
              left: 20,
              right: 20,
            }}
            android_ripple={{
              color:
                colorScheme === "dark"
                  ? "rgba(255, 255, 255, 0.22)"
                  : "rgba(0, 0, 0, 0.12)",
              foreground: true,
            }}
            style={styles.clusterRipple}
            accessibilityRole="tab"
            accessibilityState={{ selected: isFocused }}
            accessibilityLabel={accessibilityLabel}
          />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tab: {
    flex: 1,
    alignItems: "center",
  },
  content: {
    alignItems: "center",
    justifyContent: "center",
  },
  cluster: {
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  clusterRipple: {
    position: "absolute",
    alignSelf: "center",
    top: -5,
    width: 56,
    height: 56,
    borderRadius: 28,
    overflow: "hidden",
    backgroundColor: "transparent",
  },
  iconSlot: {
    width: 28,
    height: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  typingBadge: {
    position: "absolute",
    top: -4,
    right: -10,
    paddingHorizontal: 3,
    paddingVertical: 2,
    borderRadius: 8,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -11,
    minWidth: 18,
    height: 15,
    paddingHorizontal: 3,
    borderRadius: 8,
    borderWidth: 1.5,
    backgroundColor: LOGO_CHART_COLOR,
    alignItems: "center",
    justifyContent: "center",
  },
  badgeText: {
    color: "#fff",
    fontSize: 9,
    lineHeight: 11,
    fontFamily: "QuicksandBold",
    paddingBottom: 0,
  },
});
