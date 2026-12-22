import { View, StyleSheet } from "react-native";
import { Gutter } from "@/components/ui/gutter";
import { LAYOUT_SIZES } from "../constants";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";

type PageOptionsHeaderContainerProps = {
  children?: React.ReactNode;
  footer?: React.ReactNode;
  topRadius?: number;
};

export const PageOptionsHeaderContainer = ({
  children,
  footer,
  topRadius = RADIUS,
}: PageOptionsHeaderContainerProps) => {
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("background", colorScheme);
  const radiusStyle = {
    borderTopLeftRadius: topRadius,
    borderTopRightRadius: topRadius,
  };

  return (
    <View style={[styles.clip, radiusStyle]} collapsable={false}>
      <View style={[styles.surface, radiusStyle, { backgroundColor }]}>
        <View
          className="justify-center"
          style={{ height: LAYOUT_SIZES.OPTIONS_HEADER_HEIGHT }}
        >
          <Gutter size="md">{children ?? <View />}</Gutter>
        </View>
        {footer}
      </View>
      {children ? (
        <View className="border-b border-border" style={styles.bottomEdge} />
      ) : null}
    </View>
  );
};

const RADIUS = 24;

const styles = StyleSheet.create({
  clip: {
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    overflow: "hidden",
    width: "100%",
  },
  surface: {
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
    overflow: "hidden",
    width: "100%",
  },
  bottomEdge: {
    width: "100%",
  },
});
