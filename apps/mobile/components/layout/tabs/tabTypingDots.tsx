import { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";

const DOT = 3;
const TRAVEL = 3.5;
const BEAT = 280;

const BounceDot = ({ color, delay }: { color: string; delay: number }) => {
  const y = useSharedValue(0);

  useEffect(() => {
    y.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-TRAVEL, {
            duration: BEAT,
            easing: Easing.inOut(Easing.ease),
          }),
          withTiming(0, {
            duration: BEAT,
            easing: Easing.inOut(Easing.ease),
          })
        ),
        -1,
        false
      )
    );
  }, [delay, y]);

  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: y.value }],
  }));

  return (
    <Animated.View
      style={[
        {
          width: DOT,
          height: DOT,
          borderRadius: DOT / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
};

export const TabTypingDots = ({ color }: { color: string }) => (
  <View
    style={{
      height: 10,
      flexDirection: "row",
      alignItems: "flex-end",
      justifyContent: "center",
      gap: 2,
      paddingBottom: 1,
    }}
  >
    <BounceDot color={color} delay={0} />
    <BounceDot color={color} delay={120} />
    <BounceDot color={color} delay={240} />
  </View>
);
