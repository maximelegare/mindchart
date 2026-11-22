import React, { useCallback, useEffect, useMemo, useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  Easing,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

export type AskAiTab = "chat" | "notes";

const SNAP_DURATION_MS = 240;
const SNAP_EASING = Easing.out(Easing.cubic);
const SNAP = { duration: SNAP_DURATION_MS, easing: SNAP_EASING };

export const AskAiViewPager = ({
  view,
  onChange,
  chat,
  notes,
}: {
  view: AskAiTab;
  onChange: (view: AskAiTab) => void;
  chat: React.ReactNode;
  notes: React.ReactNode;
}) => {
  const [width, setWidth] = useState(0);
  const widthSV = useSharedValue(0);
  const translateX = useSharedValue(0);
  const startX = useSharedValue(0);
  const isDragging = useSharedValue(false);

  const settle = useCallback(
    (next: AskAiTab) => {
      onChange(next);
    },
    [onChange]
  );

  useEffect(() => {
    if (width <= 0) return;
    widthSV.value = width;
    if (isDragging.value) return;
    const target = view === "notes" ? -width : 0;
    if (Math.abs(translateX.value - target) < 0.5) return;
    translateX.value = withTiming(target, SNAP);
  }, [isDragging, translateX, view, width, widthSV]);

  const pan = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-20, 20])
        .failOffsetY([-24, 24])
        .onStart(() => {
          isDragging.value = true;
          startX.value = translateX.value;
        })
        .onUpdate((event) => {
          const pageWidth = widthSV.value;
          if (pageWidth <= 0) return;
          const next = startX.value + event.translationX;
          translateX.value = Math.min(0, Math.max(-pageWidth, next));
        })
        .onEnd((event) => {
          isDragging.value = false;
          const pageWidth = widthSV.value;
          if (pageWidth <= 0) return;
          const projected = translateX.value + event.velocityX * 0.2;
          const goingNotes = projected < -pageWidth / 2;
          const target = goingNotes ? -pageWidth : 0;
          translateX.value = withTiming(target, SNAP, (finished) => {
            if (!finished) return;
            runOnJS(settle)(goingNotes ? "notes" : "chat");
          });
        })
        .onFinalize(() => {
          isDragging.value = false;
        }),
    [isDragging, settle, startX, translateX, widthSV]
  );

  const trackStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const onWidthLayout = (event: LayoutChangeEvent) => {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth <= 0 || nextWidth === width) return;
    setWidth(nextWidth);
  };

  const pageWidth = width > 0 ? width : undefined;

  return (
    <GestureDetector gesture={pan}>
      <Animated.View
        collapsable={false}
        onLayout={onWidthLayout}
        className="min-h-0 flex-1"
        style={{ overflow: "hidden", width: "100%" }}
      >
        <Animated.View
          collapsable={false}
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              flexDirection: "row",
              width: width > 0 ? width * 2 : "200%",
            },
            trackStyle,
          ]}
        >
          <View
            collapsable={false}
            style={{ width: pageWidth ?? "50%", height: "100%" }}
          >
            {chat}
          </View>
          <View
            collapsable={false}
            style={{ width: pageWidth ?? "50%", height: "100%" }}
          >
            {notes}
          </View>
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
};
