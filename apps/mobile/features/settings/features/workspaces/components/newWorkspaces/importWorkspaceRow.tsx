import { Icon } from "@/components/ui/icons/icon";
import { useImportWorkspace } from "@/features/workspaces/features/importWorkspace/hooks/useImportWorkspace";
import { Button, Typography } from "@/components/ui";
import { hsl } from "@/utils/hsl";
import { useColorScheme } from "@/lib/useColorScheme";
import { View } from "react-native";
import { settingsActionImport } from "@/features/settings/settingsLabels";

type Props = {
  onImported?: () => void;
};

export const ImportWorkspaceRow = ({ onImported }: Props) => {
  const { importWorkspace } = useImportWorkspace();

  const { colorScheme } = useColorScheme();
  return (
    <Button
      variant="outline"
      className="w-full"
      style={{
        backgroundColor: "transparent",
        borderColor: hsl("border", colorScheme),
      }}
      onPress={async () => {
        const result = await importWorkspace();
        if (result.success) onImported?.();
      }}
    >
      <View className="flex-row items-center gap-2">
        <Icon name="import" color="foreground" />
        <Typography>{settingsActionImport()}</Typography>
      </View>
    </Button>
  );
};
