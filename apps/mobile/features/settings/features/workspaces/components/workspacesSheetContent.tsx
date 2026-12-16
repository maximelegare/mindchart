import { View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { CreateWorkspaceCardRow } from "./newWorkspaces/createWorkspaceRow";
import { ManageWorkspaceLayout } from "./manageWorkspace";
import { settingsWorkspaceSheetIntro } from "../labels/settingsWorkspacesLabels";

export function WorkspacesSheetContent() {
  const { colorScheme } = useColorScheme();

  return (
    <View className="flex-col gap-4 py-2">
      <Typography
        variant="p"
        padding={false}
        style={{ color: hsl("muted-foreground", colorScheme) }}
      >
        {settingsWorkspaceSheetIntro()}
      </Typography>
      <ManageWorkspaceLayout>
        <CreateWorkspaceCardRow />
      </ManageWorkspaceLayout>
    </View>
  );
}
