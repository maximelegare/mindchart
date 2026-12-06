import { useEffect, useMemo, useRef, useState } from "react";
import { ScrollView, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { cn } from "@/lib/cn";
import { ICON_OPTIONS } from "@/features/workspaces/data/icons";

const GAP = 6;
const EXPAND_DURATION_MS = 280;
const EASE = Easing.out(Easing.cubic);

type IconPickerProps = {
  value?: string | null;
  onChange: (icon: string | undefined) => void;
  options?: readonly IconName[];
  /** When true, tapping the selected icon clears it. */
  allowClear?: boolean;
};

function IconCell({
  name,
  selected,
  onPress,
  onSize,
}: {
  name: IconName;
  selected: boolean;
  onPress: () => void;
  onSize?: (size: { width: number; height: number }) => void;
}) {
  return (
    <Button
      variant="ghost"
      size="icon"
      cornerRadius="full"
      onPress={onPress}
      onLayout={
        onSize
          ? (event) => {
              const { width, height } = event.nativeEvent.layout;
              if (width > 0 && height > 0) onSize({ width, height });
            }
          : undefined
      }
      accessibilityLabel={`Icon ${name}`}
      accessibilityState={{ selected }}
      className={cn(
        "border",
        selected ? "border-white/40 bg-white/20" : "border-transparent"
      )}
    >
      <Icon
        name={name}
        color="foreground"
        size={20}
        opacity={selected ? 100 : 35}
      />
    </Button>
  );
}

export function IconPicker({
  value,
  onChange,
  options = ICON_OPTIONS,
  allowClear = false,
}: IconPickerProps) {
  const [expanded, setExpanded] = useState(false);
  const [rowHeight, setRowHeight] = useState(0);
  const [cellWidth, setCellWidth] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const [gridHeight, setGridHeight] = useState(0);
  const height = useSharedValue(0);
  const rotation = useSharedValue(0);
  const peekProgress = useSharedValue(1);
  const fittedW = useSharedValue(0);
  const containerW = useSharedValue(0);
  const didInitHeight = useRef(false);
  const scrollRef = useRef<ScrollView>(null);
  const scrollX = useRef(0);
  const pendingExpand = useRef(false);

  const expandFromStart = () => {
    pendingExpand.current = false;
    setExpanded(true);
  };

  const toggleExpanded = () => {
    if (expanded) {
      pendingExpand.current = false;
      setExpanded(false);
      return;
    }
    if (scrollX.current <= 1) {
      expandFromStart();
      return;
    }
    pendingExpand.current = true;
    scrollRef.current?.scrollTo({ x: 0, animated: true });
    setTimeout(() => {
      if (pendingExpand.current) expandFromStart();
    }, EXPAND_DURATION_MS);
  };

  const fitCount = useMemo(() => {
    if (containerWidth <= 0 || cellWidth <= 0) return 0;
    return Math.max(1, Math.floor((containerWidth + GAP) / (cellWidth + GAP)));
  }, [cellWidth, containerWidth]);

  const fittedWidth = useMemo(() => {
    if (fitCount <= 0 || cellWidth <= 0) return 0;
    return fitCount * cellWidth + (fitCount - 1) * GAP;
  }, [cellWidth, fitCount]);

  useEffect(() => {
    fittedW.value = fittedWidth;
  }, [fittedW, fittedWidth]);

  useEffect(() => {
    containerW.value = containerWidth;
  }, [containerW, containerWidth]);

  useEffect(() => {
    if (rowHeight <= 0) return;
    const target = expanded ? Math.max(gridHeight, rowHeight) : rowHeight;
    if (!didInitHeight.current) {
      height.value = target;
      didInitHeight.current = true;
      return;
    }
    const timing = { duration: EXPAND_DURATION_MS, easing: EASE };
    height.value = withTiming(target, timing);
    peekProgress.value = withTiming(expanded ? 0 : 1, timing);
    rotation.value = withTiming(expanded ? -90 : 0, timing);
  }, [expanded, gridHeight, height, peekProgress, rotation, rowHeight]);

  const heightStyle = useAnimatedStyle(() => ({
    height: height.value,
  }));

  const chevronStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${rotation.value}deg` }],
  }));

  const peekClipStyle = useAnimatedStyle(() => {
    const start = fittedW.value > 0 ? fittedW.value : containerW.value;
    const end = containerW.value;
    return {
      width: start + (end - start) * peekProgress.value,
    };
  });

  const selectedName = options.find((name) => name === value);

  const setMeasuredCellSize = ({
    width,
    height: nextHeight,
  }: {
    width: number;
    height: number;
  }) => {
    setCellWidth((prev) => (prev === width ? prev : width));
    setRowHeight((prev) => (prev === nextHeight ? prev : nextHeight));
  };

  const renderCells = (names: readonly IconName[], measure = false) =>
    names.map((iconName, index) => (
      <IconCell
        key={iconName}
        name={iconName}
        selected={value === iconName}
        onSize={measure && index === 0 ? setMeasuredCellSize : undefined}
        onPress={() =>
          onChange(value === iconName && allowClear ? undefined : iconName)
        }
      />
    ));

  const rowStyle = {
    flexDirection: "row" as const,
    alignItems: "flex-start" as const,
    gap: GAP,
  };

  const wrapStyle = {
    ...rowStyle,
    flexWrap: "wrap" as const,
    width: containerWidth || undefined,
  };

  return (
    <View className="flex-col gap-1">
      {selectedName ? (
        <View className="h-12 w-12 items-center justify-center rounded-full border border-white/40 bg-white/20">
          <Icon
            name={selectedName}
            color="foreground"
            size={24}
            opacity={100}
          />
        </View>
      ) : null}
      <View className="flex-row items-start">
        <Animated.View
          className="min-w-0 flex-1"
          style={[{ overflow: "hidden" }, rowHeight > 0 ? heightStyle : null]}
          onLayout={(event) => {
            const next = event.nativeEvent.layout.width;
            if (next > 0) {
              setContainerWidth((prev) => (prev === next ? prev : next));
            }
          }}
        >
          <View
            pointerEvents="none"
            collapsable={false}
            style={{ position: "absolute", left: 0, right: 0, opacity: 0 }}
            onLayout={(event) => {
              const next = event.nativeEvent.layout.height;
              if (next > 0)
                setGridHeight((prev) => (prev === next ? prev : next));
            }}
          >
            <View style={wrapStyle}>{renderCells(options)}</View>
          </View>

          {fitCount > 0 ? (
            <View
              pointerEvents={expanded ? "auto" : "none"}
              style={{ paddingTop: rowHeight }}
            >
              <View style={wrapStyle}>
                {renderCells(options.slice(fitCount))}
              </View>
            </View>
          ) : null}

          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                left: 0,
                overflow: "hidden",
                height: rowHeight || undefined,
              },
              peekClipStyle,
            ]}
          >
            <ScrollView
              ref={scrollRef}
              horizontal
              nestedScrollEnabled
              scrollEnabled={!expanded}
              showsHorizontalScrollIndicator={false}
              bounces={false}
              automaticallyAdjustContentInsets={false}
              contentInsetAdjustmentBehavior="never"
              keyboardShouldPersistTaps="handled"
              style={{
                height: rowHeight || undefined,
                width: containerWidth || undefined,
              }}
              contentContainerStyle={rowStyle}
              scrollEventThrottle={16}
              onScroll={(event) => {
                const x = event.nativeEvent.contentOffset.x;
                scrollX.current = x;
                if (pendingExpand.current && x <= 1) {
                  expandFromStart();
                }
              }}
              onMomentumScrollEnd={(event) => {
                const x = event.nativeEvent.contentOffset.x;
                scrollX.current = x;
                if (pendingExpand.current && x <= 1) {
                  expandFromStart();
                }
              }}
            >
              {renderCells(options, true)}
            </ScrollView>
          </Animated.View>
        </Animated.View>

        <Button
          variant="ghost"
          size="icon"
          cornerRadius="md"
          onPress={toggleExpanded}
          accessibilityLabel={expanded ? "Collapse icons" : "Show all icons"}
          className="shrink-0 border border-transparent"
        >
          <Animated.View style={chevronStyle}>
            <Icon name="chevron-left" color="foreground" size={20} />
          </Animated.View>
        </Button>
      </View>
    </View>
  );
}
