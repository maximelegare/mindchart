import { Icon } from "@/components/ui/icons/icon";
import type { Theme } from "@repo/theme/global";

type AskAiToolsIconProps = {
  color?: Theme | "text";
  size?: number;
  open?: boolean;
};

export const AskAiToolsIcon = ({
  color = "foreground",
  size = 26,
  open = false,
}: AskAiToolsIconProps) => {
  return (
    <Icon name="wrench" size={size} color={color} opacity={open ? 100 : 42} />
  );
};
