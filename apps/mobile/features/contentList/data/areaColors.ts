export const AREA_COLORS = [
  "hsl(210, 78%, 52%)",
  "hsl(162, 58%, 40%)",
  "hsl(38, 92%, 50%)",
  "hsl(340, 72%, 52%)",
  "hsl(262, 62%, 56%)",
  "hsl(16, 82%, 52%)",
  "hsl(190, 72%, 40%)",
  "hsl(84, 48%, 42%)",
  "hsl(0, 70%, 50%)",
] as const;

export const DEFAULT_AREA_COLOR = AREA_COLORS[0];

export function withHslAlpha(color: string, alpha: number): string {
  const clamped = Math.min(1, Math.max(0, alpha));
  const trimmed = color.trim();
  if (trimmed.startsWith("hsla(")) {
    return trimmed.replace(/,\s*[\d.]+\s*\)$/, `, ${clamped})`);
  }
  if (trimmed.startsWith("hsl(")) {
    return trimmed.replace(/^hsl\(/, "hsla(").replace(/\)$/, `, ${clamped})`);
  }
  return `hsla(${trimmed}, ${clamped})`;
}

export function resolveAreaColor(color: string | null | undefined): string {
  return color?.trim() ? color : DEFAULT_AREA_COLOR;
}

export function areaTintBackground(
  color: string | null | undefined,
  alpha = 0.28
): string {
  return withHslAlpha(resolveAreaColor(color), alpha);
}
