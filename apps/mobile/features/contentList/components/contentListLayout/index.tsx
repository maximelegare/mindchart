import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { type LayoutChangeEvent } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useOptionsBar } from "../optionsBar/context/optionBarContext";
import type { LayoutMode } from "../../types";
import {
  packContentListFrames,
  type PackedFrame,
} from "./packContentListFrames";

const GRID_COLUMNS = 2;
const DEFAULT_GAP = 8;
const LAYOUT_MS = 340;
const LAYOUT_EASING = Easing.bezier(0.22, 1, 0.36, 1);
const FRAME_TIMING = { duration: LAYOUT_MS, easing: LAYOUT_EASING };

export type ContentListLayoutProps = {
  mode: LayoutMode;
  children: React.ReactNode;
  gap?: number;
  columns?: number;
};

function childId(child: React.ReactElement, index: number): string {
  if (child.key == null) return `index-${index}`;
  return String(child.key);
}

type LayoutItemProps = {
  id: string;
  frame: PackedFrame | undefined;
  ready: boolean;
  children: React.ReactNode;
  onHeight: (id: string, height: number) => void;
};

const LayoutItem = ({
  id,
  frame,
  ready,
  children,
  onHeight,
}: LayoutItemProps) => {
  const x = useSharedValue(frame?.x ?? 0);
  const y = useSharedValue(frame?.y ?? 0);
  const w = useSharedValue(frame?.width ?? 0);
  const wasReady = useRef(ready);

  useLayoutEffect(() => {
    if (!frame) return;
    const shouldAnimate = ready && wasReady.current;
    wasReady.current = ready;
    if (!shouldAnimate) {
      x.value = frame.x;
      y.value = frame.y;
      w.value = frame.width;
      return;
    }
    x.value = withTiming(frame.x, FRAME_TIMING);
    y.value = withTiming(frame.y, FRAME_TIMING);
    w.value = withTiming(frame.width, FRAME_TIMING);
  }, [frame, ready, w, x, y]);

  const style = useAnimatedStyle(() => ({
    position: "absolute" as const,
    left: 0,
    top: 0,
    width: w.value,
    transform: [{ translateX: x.value }, { translateY: y.value }],
  }));

  const onLayout = useCallback(
    (event: LayoutChangeEvent) => {
      onHeight(id, event.nativeEvent.layout.height);
    },
    [id, onHeight]
  );

  return (
    <Animated.View collapsable={false} onLayout={onLayout} style={style}>
      {children}
    </Animated.View>
  );
};

/**
 * Shared list/grid layout for ContentList cards.
 * Grid uses shortest-column masonry (not left-then-right). Switching modes
 * animates each card's frame so they slide instead of jumping.
 */
export function ContentListLayout({
  mode,
  children,
  gap = DEFAULT_GAP,
  columns = GRID_COLUMNS,
}: ContentListLayoutProps) {
  const items = useMemo(
    () =>
      React.Children.toArray(children).filter(
        React.isValidElement
      ) as React.ReactElement[],
    [children]
  );
  const ids = useMemo(
    () => items.map((child, index) => childId(child, index)),
    [items]
  );
  const idsKey = ids.join("|");
  const idsRef = useRef(ids);
  idsRef.current = ids;

  const [containerWidth, setContainerWidth] = useState(0);
  const [frames, setFrames] = useState<Map<string, PackedFrame>>(new Map());
  const [ready, setReady] = useState(false);
  const heightsRef = useRef(new Map<string, number>());
  const readyRef = useRef(false);
  const lastHeightRef = useRef(0);
  const packRaf = useRef<number | null>(null);
  const settlingRef = useRef(false);
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const modeRef = useRef(mode);
  const heightValue = useSharedValue(0);

  const pack = useCallback(() => {
    const nextIds = idsRef.current;
    const idSet = new Set(nextIds);
    for (const key of [...heightsRef.current.keys()]) {
      if (!idSet.has(key)) heightsRef.current.delete(key);
    }

    const packed = packContentListFrames({
      ids: nextIds,
      heights: heightsRef.current,
      mode,
      containerWidth,
      gap,
      columns,
    });

    setFrames((prev) => {
      if (prev.size === packed.frames.size) {
        let same = true;
        for (const [id, frame] of packed.frames) {
          const old = prev.get(id);
          if (
            !old ||
            old.x !== frame.x ||
            old.y !== frame.y ||
            old.width !== frame.width
          ) {
            same = false;
            break;
          }
        }
        if (same) return prev;
      }
      return packed.frames;
    });

    if (lastHeightRef.current !== packed.height) {
      lastHeightRef.current = packed.height;
      heightValue.value = readyRef.current
        ? withTiming(packed.height, FRAME_TIMING)
        : packed.height;
    }

    const hasHeights = nextIds.some(
      (id) => (heightsRef.current.get(id) ?? 0) > 0
    );
    if (containerWidth > 0 && hasHeights && !readyRef.current) {
      readyRef.current = true;
      setReady(true);
    }
  }, [columns, containerWidth, gap, heightValue, idsKey, mode]);

  const schedulePack = useCallback(() => {
    if (packRaf.current != null) cancelAnimationFrame(packRaf.current);
    packRaf.current = requestAnimationFrame(() => {
      packRaf.current = null;
      pack();
    });
  }, [pack]);

  useLayoutEffect(() => {
    const modeChanged = modeRef.current !== mode;
    modeRef.current = mode;
    pack();
    if (!modeChanged || !readyRef.current) return;
    settlingRef.current = true;
    if (settleTimer.current) clearTimeout(settleTimer.current);
    settleTimer.current = setTimeout(() => {
      settlingRef.current = false;
      settleTimer.current = null;
      pack();
    }, LAYOUT_MS + 24);
  }, [pack, mode]);

  useEffect(() => {
    return () => {
      if (packRaf.current != null) cancelAnimationFrame(packRaf.current);
      if (settleTimer.current) clearTimeout(settleTimer.current);
    };
  }, []);

  const onContainerLayout = useCallback((event: LayoutChangeEvent) => {
    const width = Math.round(event.nativeEvent.layout.width);
    if (width > 0) {
      setContainerWidth((prev) => (prev === width ? prev : width));
    }
  }, []);

  const onHeight = useCallback(
    (id: string, height: number) => {
      const next = Math.round(height);
      if (next <= 0) return;
      if (heightsRef.current.get(id) === next) return;
      heightsRef.current.set(id, next);
      if (settlingRef.current) return;
      schedulePack();
    },
    [schedulePack]
  );

  const containerStyle = useAnimatedStyle(() => ({
    height: heightValue.value,
  }));

  return (
    <Animated.View
      collapsable={false}
      onLayout={onContainerLayout}
      style={[{ position: "relative", width: "100%" }, containerStyle]}
    >
      {frames.size > 0
        ? items.map((child, index) => {
            const id = ids[index];
            return (
              <LayoutItem
                key={id}
                id={id}
                frame={frames.get(id)}
                ready={ready}
                onHeight={onHeight}
              >
                {child}
              </LayoutItem>
            );
          })
        : null}
    </Animated.View>
  );
}

/** ContentListLayout bound to the notes options-bar grid/list mode. */
export function ContentListNotesLayout({
  children,
  gap,
}: {
  children: React.ReactNode;
  gap?: number;
}) {
  const mode = useOptionsBar((state) => state.layoutMode);
  return (
    <ContentListLayout mode={mode} gap={gap}>
      {children}
    </ContentListLayout>
  );
}
