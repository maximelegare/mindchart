import type { LayoutMode } from "../../types";

export type PackedFrame = {
  x: number;
  y: number;
  width: number;
};

type PackContentListFramesArgs = {
  ids: string[];
  heights: Map<string, number>;
  mode: LayoutMode;
  containerWidth: number;
  gap: number;
  /** Column count used in grid mode. List mode is always 1. */
  columns?: number;
};

/**
 * Packs items into a stacked list or a 2-column masonry grid.
 * Grid placement always chooses the currently shortest column so long cards
 * on one side do not leave a tall empty gap on the other.
 */
export function packContentListFrames({
  ids,
  heights,
  mode,
  containerWidth,
  gap,
  columns = 2,
}: PackContentListFramesArgs): {
  frames: Map<string, PackedFrame>;
  height: number;
} {
  const frames = new Map<string, PackedFrame>();
  if (containerWidth <= 0 || ids.length === 0) {
    return { frames, height: 0 };
  }

  const columnCount = mode === "list" ? 1 : Math.max(1, columns);
  const colWidth = (containerWidth - gap * (columnCount - 1)) / columnCount;
  const colY = Array.from({ length: columnCount }, () => 0);

  for (const id of ids) {
    let col = 0;
    for (let i = 1; i < columnCount; i++) {
      if (colY[i] < colY[col]) col = i;
    }

    frames.set(id, {
      x: col * (colWidth + gap),
      y: colY[col],
      width: colWidth,
    });

    const height = heights.get(id) ?? 0;
    if (height > 0) {
      colY[col] += height + gap;
    }
  }

  const packed = Math.max(0, ...colY);
  return { frames, height: packed > 0 ? packed - gap : 0 };
}
