import { useNotesAndThoughtsController } from "@/api/controllers/useNotesAndThoughtsController";
import { Button, Typography } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/modal/custom/loadingState/loadingState";
import { useModal } from "@/components/ui/modal/modal";
import { useState } from "react";
import { useBottomSheetModal } from "@gorhom/bottom-sheet";
import { Alert, View } from "react-native";
import { seedNotes } from "@/seed/parsedSeedData";
import {
  SettingsSeedDatabaseDescription,
  settingsClearSeedDataFailedAlertTitle,
  settingsClearSeedDataLoadingTitle,
  settingsSeedDatabaseEnterNumberAlert,
  settingsSeedDatabaseFailedAlertTitle,
  settingsSeedDatabaseLoadingTitle,
  settingsSeedDatabaseNotesPlaceholder,
} from "@/features/settings/features/developer/labels/settingsDeveloperLabels";
import { settingsActionSeed } from "@/features/settings/settingsLabels";

export function useSeedDatabase() {
  const [numberOfNotes, setNumberOfNotes] = useState(
    seedNotes.length.toString()
  );
  const [isSeeding, setIsSeeding] = useState(false);
  const { openModal, closeModal } = useModal();
  const { useSeedDatabaseMutation, useClearSeedDataMutation } =
    useNotesAndThoughtsController();
  const { mutateAsync: seedDatabaseAsync } = useSeedDatabaseMutation();
  const { mutateAsync: clearSeedDataAsync } = useClearSeedDataMutation();

  const seedDatabase = async () => {
    if (numberOfNotes === "") {
      Alert.alert(settingsSeedDatabaseEnterNumberAlert());
      return false;
    }
    setIsSeeding(true);
    try {
      await seedDatabaseAsync(parseInt(numberOfNotes));
    } catch (error) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : String(error ?? "");
      Alert.alert(settingsSeedDatabaseFailedAlertTitle(), message);
    } finally {
      setIsSeeding(false);
    }
    return true;
  };

  const clearSeedData = async () => {
    openModal({
      dismissOnBackgroundPress: false,
      customContent: () => (
        <LoadingState
          title={settingsClearSeedDataLoadingTitle()}
          size="large"
        />
      ),
    });
    try {
      await clearSeedDataAsync();
    } catch (error) {
      console.error(error);
      const message =
        error instanceof Error ? error.message : String(error ?? "");
      Alert.alert(settingsClearSeedDataFailedAlertTitle(), message);
    } finally {
      closeModal();
    }
  };

  const confirmClearSeedData = () => {
    openModal({
      modalName: "CLEAR_SEED_DATA",
      onConfirm: () => {
        void clearSeedData();
      },
    });
  };

  return {
    numberOfNotes,
    setNumberOfNotes,
    isSeeding,
    seedDatabase,
    confirmClearSeedData,
  };
}

export function SeedDatabaseSheetContent({
  numberOfNotes,
  onChangeNumberOfNotes,
  onSeed,
  isSeeding,
}: {
  numberOfNotes: string;
  onChangeNumberOfNotes: (value: string) => void;
  onSeed: () => Promise<boolean>;
  isSeeding: boolean;
}) {
  const { dismiss } = useBottomSheetModal();

  if (isSeeding) {
    return (
      <LoadingState title={settingsSeedDatabaseLoadingTitle()} size="large" />
    );
  }

  return (
    <View className="gap-3">
      <Typography variant="p" className="text-muted-foreground">
        <SettingsSeedDatabaseDescription maxNotes={seedNotes.length} />
      </Typography>
      <View className="flex-row gap-2 items-center">
        <Button
          variant="default"
          onPress={() => {
            void (async () => {
              const finished = await onSeed();
              if (finished) dismiss();
            })();
          }}
        >
          <Typography>{settingsActionSeed()}</Typography>
        </Button>
        <Input
          style={{ width: 100 }}
          placeholder={settingsSeedDatabaseNotesPlaceholder()}
          keyboardType="number-pad"
          value={numberOfNotes}
          onChangeText={onChangeNumberOfNotes}
        />
      </View>
    </View>
  );
}
