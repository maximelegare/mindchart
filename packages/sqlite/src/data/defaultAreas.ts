/** Seeded on first launch of an empty workspace. Colors match mobile AREA_COLORS. */
export const DEFAULT_AREAS = [
  { label: "Work", color: "hsl(210, 78%, 52%)", icon: "briefcase-business" },
  { label: "Personal", color: "hsl(38, 92%, 50%)", icon: "rocket" },
  { label: "Finance", color: "hsl(162, 58%, 40%)", icon: "piggy-bank" },
  { label: "Home", color: "hsl(340, 72%, 52%)", icon: "house" },
  { label: "Family", color: "hsl(262, 62%, 56%)", icon: "heart" },
] as const;
