import { View } from "react-native";
import { Folder } from "@repo/zod-schemas";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { FolderActionsMenu } from "@/features/contentList/features/folderContents/components/folderActionsMenu";
import {
  resolveAreaColor,
  withHslAlpha,
} from "@/features/contentList/data/areaColors";
import { resolveAreaIcon } from "@/features/contentList/data/areaIcons";

type FolderCardProps = {
  folder: Folder;
  onPress: () => void;
  variant?: "chip" | "area";
};

export const FolderCard = ({
  folder,
  onPress,
  variant = "chip",
}: FolderCardProps) => {
  const color = resolveAreaColor(folder.color);

  if (variant === "area") {
    return (
      <FolderActionsMenu
        target={{ kind: "folder", folder }}
        onNavigate={onPress}
        className="w-full"
        hitSlop={0}
      >
        <View
          className="w-full items-center justify-center gap-2 rounded-2xl px-2"
          style={{
            aspectRatio: 1,
            backgroundColor: withHslAlpha(color, 0.22),
            borderWidth: 1,
            borderColor: withHslAlpha(color, 0.4),
          }}
        >
          <Icon
            name={resolveAreaIcon(folder.icon)}
            hslColor="#FFFFFF"
            size={28}
          />
          <Typography variant="h4" numberOfLines={2} className="text-center">
            {folder.label}
          </Typography>
        </View>
      </FolderActionsMenu>
    );
  }

  return (
    <FolderActionsMenu
      target={{ kind: "folder", folder }}
      onNavigate={onPress}
      className="shrink-0"
    >
      <View className="bg-card rounded-2xl px-3.5 py-2.5 flex-row items-center gap-2 self-start">
        <Icon name="folder" color="muted-foreground" size={16} />
        <Typography variant="h4" numberOfLines={1} className="max-w-40">
          {folder.label}
        </Typography>
      </View>
    </FolderActionsMenu>
  );
};
