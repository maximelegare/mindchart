import React, { useEffect } from "react";
import Svg, { Rect } from "react-native-svg";
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";

const AnimatedRect = Animated.createAnimatedComponent(Rect);

const FLARE_MS = 1150;
const FLARE_LEN = 52;
const RADIUS = 8;
const STROKE = 1.5;
const CHIP_BORDER = 1;

function roundedRectPerimeter(width: number, height: number, radius: number) {
  const r = Math.min(radius, width / 2, height / 2);
  return 2 * (width + height - 2 * r) + 2 * Math.PI * r;
}

export const AskAiModelChipFlare = ({
  nonce,
  width,
  height,
}: {
  nonce: number;
  width: number;
  height: number;
}) => {
  const inset = STROKE / 2;
  const rw = Math.max(0, width - inset * 2);
  const rh = Math.max(0, height - inset * 2);
  const radius = Math.min(RADIUS, rw / 2, rh / 2);
  const perimeter = roundedRectPerimeter(rw, rh, radius);
  const dashGap = Math.max(perimeter - FLARE_LEN, 1);
  const offset = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (nonce === 0 || width <= 0 || height <= 0) return;
    offset.value = 0;
    opacity.value = 0.55;
    offset.value = withTiming(-perimeter, {
      duration: FLARE_MS,
      easing: Easing.inOut(Easing.cubic),
    });
    opacity.value = withDelay(
      FLARE_MS * 0.55,
      withTiming(0, {
        duration: FLARE_MS * 0.45,
        easing: Easing.in(Easing.quad),
      })
    );
  }, [height, nonce, offset, opacity, perimeter, width]);

  const rectProps = useAnimatedProps(() => ({
    strokeDashoffset: offset.value,
  }));
  const wrapStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (width <= 0 || height <= 0) return null;

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          top: -CHIP_BORDER,
          left: -CHIP_BORDER,
          width,
          height,
        },
        wrapStyle,
      ]}
    >
      <Svg width={width} height={height}>
        <AnimatedRect
          animatedProps={rectProps}
          x={inset}
          y={inset}
          width={rw}
          height={rh}
          rx={radius}
          ry={radius}
          fill="none"
          stroke="hsla(0, 0%, 100%, 0.72)"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={`${FLARE_LEN} ${dashGap}`}
        />
      </Svg>
    </Animated.View>
  );
};
