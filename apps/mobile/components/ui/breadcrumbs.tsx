import React, { useState } from "react";
import { Pressable, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import Svg, { Path } from "react-native-svg";
import { Button } from "@/components/ui/button";
import { Typography } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons/icon";
import { cn } from "@/lib/cn";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";

export type BreadcrumbItem = {
  id: string;
  name: string;
  /** Optional tinted background, typically an Area color wash. */
  tint?: string;
};

type BreadcrumbsProps = {
  items: BreadcrumbItem[];
  onNavigate: (id: string) => void;
  className?: string;
  /** When true, crumbs and back control are non-interactive with a muted look. */
  disabled?: boolean;
  /** When provided, fully replaces the default crumb for each item. */
  renderItem?: (args: {
    item: BreadcrumbItem;
    index: number;
    isLast: boolean;
  }) => React.ReactNode;
};

const isRootItem = (item: BreadcrumbItem) =>
  item.id === "root" || item.id === "Root";

const CHEVRON_HEIGHT = 29;
const BUMP_RADIUS = CHEVRON_HEIGHT / 2;
/** Indent is a larger concentric circle so the gap stays even. */
const JOIN_GAP = 4;
const INDENT_RADIUS = BUMP_RADIUS + JOIN_GAP;
const INDENT_SHOULDER = Math.sqrt(
  INDENT_RADIUS * INDENT_RADIUS - BUMP_RADIUS * BUMP_RADIUS
);
const KAPPA = 0.5519150244935106;
/** Align bump center with indent center. */
const CHEVRON_JOIN = BUMP_RADIUS;

/** Convex semicircle to the right of the vertical at `cx`. Top → bottom. */
function convexRight(cx: number, r: number) {
  const k = KAPPA * r;
  return [
    `C ${cx + k} 0 ${cx + r} ${r - k} ${cx + r} ${r}`,
    `C ${cx + r} ${r + k} ${cx + k} ${2 * r} ${cx} ${2 * r}`,
  ].join(" ");
}

/** Larger concentric indent, clipped to the chip. Bottom shoulder → top shoulder. */
function concaveLeft() {
  const r = INDENT_RADIUS;
  const mid = BUMP_RADIUS;
  const s = INDENT_SHOULDER;
  return [`A ${r} ${r} 0 0 0 ${r} ${mid}`, `A ${r} ${r} 0 0 0 ${s} 0`].join(
    " "
  );
}

/** Convex semicircle to the left of the vertical at `cx`. Bottom → top. */
function convexLeft(cx: number, r: number) {
  const k = KAPPA * r;
  return [
    `C ${cx - k} ${2 * r} ${cx - r} ${r + k} ${cx - r} ${r}`,
    `C ${cx - r} ${r - k} ${cx - k} 0 ${cx} 0`,
  ].join(" ");
}

function crumbPath(width: number, nested: boolean) {
  const r = BUMP_RADIUS;
  if (!nested) {
    return [
      `M ${r} 0`,
      `L ${width - r} 0`,
      convexRight(width - r, r),
      `L ${r} ${2 * r}`,
      convexLeft(r, r),
      "Z",
    ].join(" ");
  }
  const s = INDENT_SHOULDER;
  return [
    `M ${s} 0`,
    `L ${width - r} 0`,
    convexRight(width - r, r),
    `L ${s} ${CHEVRON_HEIGHT}`,
    concaveLeft(),
    "Z",
  ].join(" ");
}

/** Rounded chip. Home is a pill; nested crumbs indent with the same front curve. */
export function BreadcrumbChevronSegment({
  color,
  nested = false,
  children,
}: {
  color: string;
  nested?: boolean;
  zIndex?: number;
  children: React.ReactNode;
}) {
  const [width, setWidth] = useState(0);

  return (
    <View
      onLayout={(event) => {
        const next = event.nativeEvent.layout.width;
        if (next !== width) setWidth(next);
      }}
      style={{
        height: CHEVRON_HEIGHT,
        justifyContent: "center",
        paddingLeft: nested ? INDENT_RADIUS + 10 : BUMP_RADIUS,
        paddingRight: BUMP_RADIUS + 4,
        marginLeft: nested ? -CHEVRON_JOIN : 0,
        overflow: "visible",
      }}
    >
      {width > 0 ? (
        <Svg
          pointerEvents="none"
          width={width + 2}
          height={CHEVRON_HEIGHT + 2}
          viewBox={`-1 -1 ${width + 2} ${CHEVRON_HEIGHT + 2}`}
          style={{ position: "absolute", left: -1, top: -1 }}
        >
          <Path d={crumbPath(width, nested)} fill={color} />
        </Svg>
      ) : null}
      {children}
    </View>
  );
}

/** Default crumb — matches notes `FolderBreadcrumbCrumb` visuals. */
export function BreadcrumbCrumb({
  item,
  isLast,
  index = 0,
  onNavigate,
  disabled = false,
}: {
  item: BreadcrumbItem;
  isLast: boolean;
  index?: number;
  onNavigate: (id: string) => void;
  disabled?: boolean;
}) {
  const isRoot = isRootItem(item);
  const { colorScheme } = useColorScheme();
  const grey = hsl("input", colorScheme);
  const color = isRoot ? grey : (item.tint ?? grey);

  return (
    <View
      className="flex-row items-center shrink-0"
      collapsable={false}
      style={{ opacity: isLast ? 1 : 0.5 }}
    >
      <Pressable
        disabled={disabled}
        onPress={() => onNavigate(item.id)}
        hitSlop={4}
      >
        <BreadcrumbChevronSegment
          color={color}
          nested={!isRoot}
          zIndex={30 - index}
        >
          {isRoot ? (
            <Icon name="house" color="text" size={16} />
          ) : (
            <Typography variant="h5" numberOfLines={1}>
              {item.name}
            </Typography>
          )}
        </BreadcrumbChevronSegment>
      </Pressable>
    </View>
  );
}

export const Breadcrumbs = ({
  items,
  onNavigate,
  renderItem,
  className,
  disabled = false,
}: BreadcrumbsProps) => {
  const backDisabled = disabled || items.length <= 1;

  const handleGoBack = () => {
    if (disabled || items.length <= 1) return;
    onNavigate(items[items.length - 2].id);
  };

  return (
    <View
      className={cn(
        "min-w-0 w-full flex-row items-center",
        disabled && "opacity-50",
        className
      )}
      pointerEvents={disabled ? "none" : "auto"}
    >
      <Button
        variant="ghost"
        size="xs"
        cornerRadius="sm"
        disabled={backDisabled}
        onPress={handleGoBack}
        className={cn(
          "h-10 w-8 shrink-0 bg-input rounded-sm items-center justify-center",
          backDisabled ? "opacity-50" : ""
        )}
      >
        <Icon
          name="chevron-left"
          color="text"
          opacity={backDisabled ? 50 : 100}
        />
      </Button>

      <ScrollView
        horizontal
        nestedScrollEnabled
        keyboardShouldPersistTaps="handled"
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
        contentContainerStyle={{
          alignItems: "center",
          paddingHorizontal: 8,
          gap: 0,
        }}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;

          if (renderItem) {
            return (
              <React.Fragment key={item.id}>
                {renderItem({ item, index, isLast })}
              </React.Fragment>
            );
          }

          return (
            <BreadcrumbCrumb
              key={item.id}
              item={item}
              index={index}
              isLast={isLast}
              onNavigate={onNavigate}
              disabled={disabled}
            />
          );
        })}
      </ScrollView>
    </View>
  );
};
