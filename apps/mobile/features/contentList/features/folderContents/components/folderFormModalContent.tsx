import { Button, Typography } from "@/components/ui";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ModalTitle } from "@/components/ui/modal/components/modalTitle";
import { useModal } from "@/components/ui/modal/modal";
import { BottomSheetTextInput } from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { ActivityIndicator, Alert, View } from "react-native";
import { AreaColorPicker } from "@/features/contentList/components/areaColorPicker";
import { DEFAULT_AREA_COLOR } from "@/features/contentList/data/areaColors";
import {
  FolderFormCancelLabel,
  FolderFormColorLabel,
  FolderFormCreateButtonLabel,
  FolderFormCreatingButtonLabel,
  FolderFormKind,
  FolderFormMode,
  FolderFormNameLabel,
  FolderFormSaveButtonLabel,
  FolderFormSavingButtonLabel,
  FolderFormTitle,
  folderFormCreateFailedAlertTitle,
  folderFormEditFailedAlertTitle,
  folderFormNamePlaceholder,
  folderFormNameRequiredError,
} from "./folderFormLabels";

type FolderFormModalContentProps = {
  mode: FolderFormMode;
  kind?: FolderFormKind;
  initialLabel?: string;
  initialColor?: string | null;
  onSave: (label: string, color?: string | null) => Promise<void>;
  /** Prefer this over the modal close when hosting in a bottom sheet. */
  onClose?: () => void;
  inBottomSheet?: boolean;
  disableSubmit?: boolean;
};

type FolderFormValues = {
  label: string;
  color: string;
};

export const FolderFormModalContent = ({
  mode,
  kind = "folder",
  initialLabel = "",
  initialColor,
  onSave,
  onClose,
  inBottomSheet = false,
  disableSubmit = false,
}: FolderFormModalContentProps) => {
  const modal = useModal();
  const close = onClose ?? modal.closeModal;
  const [isPending, setIsPending] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const isArea = kind === "area";
  const resolvedInitialColor = initialColor?.trim()
    ? initialColor
    : DEFAULT_AREA_COLOR;

  const {
    control,
    handleSubmit,
    formState: { isValid, isDirty },
  } = useForm<FolderFormValues>({
    mode: "onChange",
    defaultValues: {
      label: initialLabel,
      color: resolvedInitialColor,
    },
  });

  const submit = handleSubmit(async (values) => {
    if (disableSubmit) return;
    const trimmed = values.label.trim();
    if (!trimmed) return;
    const colorUnchanged = !isArea || values.color === resolvedInitialColor;
    if (mode === "edit" && trimmed === initialLabel && colorUnchanged) return;

    setErrorMessage(null);
    setIsPending(true);
    try {
      await onSave(trimmed, isArea ? values.color : null);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      setErrorMessage(message);
      Alert.alert(
        mode === "create"
          ? folderFormCreateFailedAlertTitle()
          : folderFormEditFailedAlertTitle(),
        message
      );
    } finally {
      setIsPending(false);
    }
  });

  return (
    <View className="flex-col gap-4">
      {!inBottomSheet ? (
        <ModalTitle title={<FolderFormTitle mode={mode} kind={kind} />} />
      ) : null}

      {errorMessage ? (
        <Typography className="text-foreground-errors" variant="p">
          {errorMessage}
        </Typography>
      ) : null}

      <Controller
        control={control}
        name="label"
        rules={{
          validate: (v) => v.trim().length > 0 || folderFormNameRequiredError(),
        }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="folder-label">
              <FolderFormNameLabel />
            </Label>
            {inBottomSheet ? (
              <BottomSheetTextInput
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={folderFormNamePlaceholder(kind)}
                autoFocus
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={submit}
              />
            ) : (
              <Input
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                placeholder={folderFormNamePlaceholder(kind)}
                autoFocus
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={submit}
              />
            )}
          </View>
        )}
      />

      {isArea ? (
        <Controller
          control={control}
          name="color"
          rules={{ required: true }}
          render={({ field: { value, onChange } }) => (
            <View className="flex-col gap-1">
              <Label nativeID="area-color">
                <FolderFormColorLabel />
              </Label>
              <AreaColorPicker value={value} onChange={onChange} />
            </View>
          )}
        />
      ) : null}

      <View className="flex-row justify-end gap-2 mt-2 items-center">
        <Button variant="default" onPress={close} disabled={isPending}>
          <Typography>
            <FolderFormCancelLabel />
          </Typography>
        </Button>
        <Button
          variant="default"
          disabled={
            disableSubmit ||
            !isValid ||
            isPending ||
            (mode === "edit" ? !isDirty : false)
          }
          onPress={submit}
        >
          {isPending ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator size="small" />
              <Typography>
                {mode === "create" ? (
                  <FolderFormCreatingButtonLabel />
                ) : (
                  <FolderFormSavingButtonLabel />
                )}
              </Typography>
            </View>
          ) : (
            <Typography>
              {mode === "create" ? (
                <FolderFormCreateButtonLabel />
              ) : (
                <FolderFormSaveButtonLabel />
              )}
            </Typography>
          )}
        </Button>
      </View>
    </View>
  );
};
