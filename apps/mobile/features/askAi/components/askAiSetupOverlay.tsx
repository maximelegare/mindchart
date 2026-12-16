import React, {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
} from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import Animated, {
  Easing,
  interpolate,
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { useCanUseAiEngine } from "@/features/aiManager";
import { ASK_AI_TOOLBAR_GAP } from "../hooks/useAskAiKeyboardOverlap";
import { useAskAiSetupStore } from "../context/askAiSetupStore";
import { AskAiSetupRequired, SETUP_CARD_RADIUS } from "./askAiSetupRequired";

const COLLAPSE_MS = 820;
const COLLAPSE_EASING = Easing.bezier(0.4, 0, 0.15, 1);

export type AskAiSetupOverlayHandle = {
  close: () => void;
};

export const AskAiSetupOverlay = forwardRef<
  AskAiSetupOverlayHandle,
  {
    open: boolean;
    onClosed: () => void;
  }
>(function AskAiSetupOverlay({ open, onClosed }, ref) {
  const insets = useSafeAreaInsets();
  const canUseLlamaChat = useCanUseAiEngine("llamaChat");
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const cardRef = useRef<View>(null);
  const closingRef = useRef(false);
  const progress = useSharedValue(0);
  const deltaX = useSharedValue(0);
  const deltaY = useSharedValue(0);
  const scaleXTo = useSharedValue(0.08);
  const scaleYTo = useSharedValue(0.08);
  const headerTop = insets.top + LAYOUT_SIZES.HEADER_HEIGHT;

  const resetClosing = useCallback(() => {
    closingRef.current = false;
  }, []);

  const finishClose = useCallback(() => {
    closingRef.current = false;
    onClosed();
  }, [onClosed]);

  const close = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    if (!canUseLlamaChat) {
      useAskAiSetupStore.getState().setUnsolvedHighlight(true);
    }
    useAskAiSetupStore.getState().triggerFlare();
    const targetNode = useAskAiSetupStore.getState().targetNode;
    const fallbackX = windowWidth / 2;
    const fallbackY = windowHeight - 72;
    const runTiming = () => {
      progress.value = withTiming(
        1,
        { duration: COLLAPSE_MS, easing: COLLAPSE_EASING },
        (finished) => {
          if (finished) runOnJS(finishClose)();
          else runOnJS(resetClosing)();
        }
      );
    };
    const measureTarget = (
      callback: (x: number, y: number, width: number, height: number) => void
    ) => {
      if (!targetNode) {
        callback(fallbackX, fallbackY, 16, 16);
        return;
      }
      targetNode.measureInWindow((x, y, width, height) => {
        if (width <= 0 || height <= 0) {
          callback(fallbackX, fallbackY, 16, 16);
          return;
        }
        callback(x, y, width, height);
      });
    };
    measureTarget((tx, ty, tw, th) => {
      const targetX = tx + tw / 2;
      const targetY = ty + th / 2;
      cardRef.current?.measureInWindow((x, y, width, height) => {
        if (width <= 0 || height <= 0) {
          runTiming();
          return;
        }
        deltaX.value = targetX - (x + width / 2);
        deltaY.value = targetY - (y + height / 2);
        scaleXTo.value = tw / width;
        scaleYTo.value = th / height;
        runTiming();
      });
    });
  }, [
    deltaX,
    deltaY,
    finishClose,
    progress,
    resetClosing,
    scaleXTo,
    scaleYTo,
    windowHeight,
    windowWidth,
    canUseLlamaChat,
  ]);

  useImperativeHandle(ref, () => ({ close }), [close]);

  useEffect(() => {
    if (open) {
      progress.value = 0;
      closingRef.current = false;
    }
  }, [open, progress]);

  const cardStyle = useAnimatedStyle(() => {
    const p = progress.value;
    return {
      opacity: interpolate(p, [0, 0.78, 1], [1, 1, 0]),
      transform: [
        { translateX: interpolate(p, [0, 1], [0, deltaX.value]) },
        { translateY: interpolate(p, [0, 1], [0, deltaY.value]) },
        {
          scaleX: interpolate(p, [0, 0.55, 1], [1, 0.18, scaleXTo.value]),
        },
        {
          scaleY: interpolate(p, [0, 1], [1, scaleYTo.value]),
        },
      ],
    };
  });

  const tintStyle = useAnimatedStyle(() => ({
    opacity: interpolate(progress.value, [0, 0.35, 0.8], [0, 0.7, 0.92]),
  }));

  if (!open) return null;

  return (
    <View
      pointerEvents="box-none"
      style={[StyleSheet.absoluteFill, { zIndex: 30, elevation: 30 }]}
    >
      <View
        pointerEvents="box-none"
        style={[
          styles.layer,
          {
            marginTop: headerTop,
            paddingBottom: 96 + ASK_AI_TOOLBAR_GAP,
          },
        ]}
      >
        <View pointerEvents="box-none" style={styles.center}>
          <Animated.View style={[styles.fly, cardStyle]}>
            <View ref={cardRef} collapsable={false} style={styles.clip}>
              <AskAiSetupRequired onMinimize={close} />
              <Animated.View
                pointerEvents="none"
                style={[styles.tint, tintStyle]}
              />
            </View>
          </Animated.View>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  layer: {
    flex: 1,
    overflow: "visible",
  },
  center: {
    flex: 1,
    justifyContent: "center",
    paddingHorizontal: 16,
    overflow: "visible",
  },
  fly: {
    zIndex: 40,
    elevation: 40,
  },
  clip: {
    borderRadius: SETUP_CARD_RADIUS,
  },
  tint: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#0a0a0a",
  },
});
