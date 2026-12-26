import {
  ICON_METADATA,
  type IconName,
} from "@/components/ui/icons/icon-registry";

export const DEFAULT_AREA_ICON: IconName = "scan";

export const AREA_ICONS: IconName[] = [
  "scan",
  "house",
  "briefcase-business",
  "book",
  "brain",
  "lightbulb",
  "heart",
  "star",
  "rocket",
  "sprout",
  "target",
  "plane",
  "piggy-bank",
  "shopping-cart",
  "user-round",
  "calendar",
  "map-pin",
  "palette",
  "sparkles",
  "shapes",
  "layers",
  "notebook-text",
  "activity",
  "cpu",
  "headset",
  "languages",
  "message-circle-text",
  "tag",
  "folder",
];

export function resolveAreaIcon(icon?: string | null): IconName {
  if (icon && icon in ICON_METADATA) return icon as IconName;
  return DEFAULT_AREA_ICON;
}
