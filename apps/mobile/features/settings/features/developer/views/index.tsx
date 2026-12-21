import { View } from "react-native";
import { useRouter } from "expo-router";
import ListItem from "@/components/ui/list-item";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { SettingsGroupTitle } from "@/features/settings/components/settingsGroupTitle";
import { SettingsSheetRow } from "@/features/settings/components/settingsSheetRow";
import {
  SeedDatabaseSheetContent,
  useSeedDatabase,
} from "../features/seed/seedDatabase";
import {
  SettingsClearSeedDataTitle,
  SettingsDatabaseGroupTitle,
  SettingsSeedDatabaseTitle,
  SettingsToolsGroupTitle,
} from "../labels/settingsDeveloperLabels";
import { settingsDbInspectorRowLabel } from "@/features/settings/settingsLabels";

export const DeveloperSettingsFeature = () => {
  const { push } = useRouter();
  const {
    numberOfNotes,
    setNumberOfNotes,
    isSeeding,
    seedDatabase,
    confirmClearSeedData,
  } = useSeedDatabase();

  return (
    <View className="flex-col gap-6">
      <View>
        <SettingsGroupTitle>
          <SettingsDatabaseGroupTitle />
        </SettingsGroupTitle>
        <SettingsSheetRow
          label={<SettingsSeedDatabaseTitle />}
          surface="none"
          sheetTitle={<SettingsSeedDatabaseTitle />}
          snapPoints={["50%"]}
        >
          <SeedDatabaseSheetContent
            numberOfNotes={numberOfNotes}
            onChangeNumberOfNotes={setNumberOfNotes}
            onSeed={() => seedDatabase()}
            isSeeding={isSeeding}
          />
        </SettingsSheetRow>
        <ListItem
          surface="none"
          label={<SettingsClearSeedDataTitle />}
          borderBottom={false}
          onPress={confirmClearSeedData}
        />
      </View>
      <View>
        <SettingsGroupTitle>
          <SettingsToolsGroupTitle />
        </SettingsGroupTitle>
        <ListItem
          surface="none"
          label={settingsDbInspectorRowLabel()}
          borderBottom={false}
          onPress={() => push("/settings/developer/inspector")}
        />
      </View>
      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
};
