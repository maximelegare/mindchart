import { isTextLikeType, parseTextContentStyle } from "@repo/zod-schemas";

type RetrieveThought = {
  id: string;
  type?: string;
  content?: { style?: unknown };
};

const asRetrieveThought = (thought: unknown): RetrieveThought =>
  thought as RetrieveThought;

const isInlineThought = (thought: RetrieveThought | undefined) =>
  Boolean(
    thought &&
    isTextLikeType(thought.type) &&
    parseTextContentStyle(thought.content?.style) === "inline"
  );

export const paragraphRange = (
  thoughts: readonly unknown[],
  index: number
): [number, number] => {
  const thought = asRetrieveThought(thoughts[index]);
  if (!thought || !isTextLikeType(thought.type)) return [index, index];

  let start = index;
  let end = index;

  if (isInlineThought(thought)) {
    while (
      start > 0 &&
      isInlineThought(asRetrieveThought(thoughts[start - 1]))
    ) {
      start -= 1;
    }
    const previous = asRetrieveThought(thoughts[start - 1]);
    if (
      start > 0 &&
      isTextLikeType(previous?.type) &&
      !isInlineThought(previous)
    ) {
      start -= 1;
    }
    while (
      end + 1 < thoughts.length &&
      isInlineThought(asRetrieveThought(thoughts[end + 1]))
    ) {
      end += 1;
    }
    return [start, end];
  }

  while (
    end + 1 < thoughts.length &&
    isInlineThought(asRetrieveThought(thoughts[end + 1]))
  ) {
    end += 1;
  }
  return [start, end];
};

export function expandRetrieveThoughts<T extends { id: string }>(
  thoughts: readonly T[],
  matchedIds: Set<string>
): T[] {
  const selected = new Set<number>();
  thoughts.forEach((thought, index) => {
    if (!matchedIds.has(thought.id)) return;
    const [start, end] = paragraphRange(thoughts, index);
    for (let cursor = start; cursor <= end; cursor += 1) {
      selected.add(cursor);
    }
    if (start > 0) selected.add(start - 1);
    if (end + 1 < thoughts.length) selected.add(end + 1);
  });
  return thoughts.filter((_, index) => selected.has(index));
}
