import { useState } from "react";
import { ActivityIndicator, Pressable, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Typography } from "@/components/ui/typography";
import { Icon } from "@/components/ui/icons/icon";
import { BottomSheetTextInput } from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { settingsActionCancel } from "@/features/settings/settingsLabels";
import {
  workspaceConfirmPasswordLabel,
  workspaceConfirmPasswordPlaceholder,
  workspaceExportChooseFolderLabel,
  workspaceExportConfirmLabel,
  workspaceExportDestinationLabel,
  workspaceExportFileNameLabel,
  workspaceExportPasswordDescription,
  workspaceExportPasswordPlaceholder,
  workspaceExportingButtonLabel,
  workspacePasswordFieldLabel,
  workspacePasswordMinLengthError,
  workspacePasswordMismatchError,
} from "@/features/workspaces/workspaceModalLabels";
import {
  MIN_PASSWORD_LENGTH,
  PasswordField,
} from "@/features/workspaces/components/modals/workspacePasswordModal";
import { type ExportDestination } from "../data/exportDestination";

type FormValues = {
  fileName: string;
  password: string;
  confirmPassword: string;
};

type WorkspaceExportFormProps = {
  initialFileName: string;
  destination: ExportDestination | null;
  onChooseFolder: () => void;
  onCancel: () => void;
  onExport: (values: {
    fileName: string;
    password: string;
    destination: ExportDestination;
  }) => void | Promise<void>;
};

export function WorkspaceExportForm({
  initialFileName,
  destination,
  onChooseFolder,
  onCancel,
  onExport,
}: WorkspaceExportFormProps) {
  const [submitting, setSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    watch,
    formState: { isValid },
  } = useForm<FormValues>({
    mode: "onChange",
    defaultValues: {
      fileName: initialFileName,
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  const submit = handleSubmit(async (values) => {
    if (!destination) return;
    setSubmitting(true);
    try {
      await onExport({
        fileName: values.fileName.trim(),
        password: values.password,
        destination,
      });
    } finally {
      setSubmitting(false);
    }
  });

  const canExport = isValid && Boolean(destination) && !submitting;

  return (
    <View className="flex-col gap-4">
      <Controller
        control={control}
        name="fileName"
        rules={{ validate: (value) => value.trim().length > 0 }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="export-file-name">
              {workspaceExportFileNameLabel()}
            </Label>
            <View className="flex-row items-center border border-input bg-background rounded-2xl h-14">
              <BottomSheetTextInput
                nativeID="export-file-name"
                value={value}
                onChangeText={onChange}
                onBlur={onBlur}
                autoCapitalize="none"
                autoCorrect={false}
                className="flex-1 border-0 bg-transparent rounded-none h-full px-3"
              />
            </View>
          </View>
        )}
      />

      <Typography variant="muted">
        {workspaceExportPasswordDescription()}
      </Typography>

      <Controller
        control={control}
        name="password"
        rules={{
          validate: (value) =>
            value.length >= MIN_PASSWORD_LENGTH ||
            workspacePasswordMinLengthError(MIN_PASSWORD_LENGTH),
        }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="export-password">
              {workspacePasswordFieldLabel()}
            </Label>
            <PasswordField
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inBottomSheet
              placeholder={workspaceExportPasswordPlaceholder()}
            />
          </View>
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        rules={{
          validate: (value) =>
            value === password || workspacePasswordMismatchError(),
        }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="export-password-confirm">
              {workspaceConfirmPasswordLabel()}
            </Label>
            <PasswordField
              value={value}
              onChangeText={onChange}
              onBlur={onBlur}
              inBottomSheet
              placeholder={workspaceConfirmPasswordPlaceholder()}
            />
          </View>
        )}
      />

      <View className="flex-col gap-1">
        <Label nativeID="export-destination">
          {workspaceExportDestinationLabel()}
        </Label>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={workspaceExportDestinationLabel()}
          onPress={onChooseFolder}
          disabled={submitting}
          className="flex-row items-center gap-3 border border-input bg-background rounded-2xl h-14 px-3"
        >
          <Icon name="folder" color="muted-foreground" size={20} />
          <Typography
            className={
              destination
                ? "flex-1 text-foreground"
                : "flex-1 text-muted-foreground"
            }
            numberOfLines={1}
          >
            {destination?.label ?? workspaceExportChooseFolderLabel()}
          </Typography>
          <Icon name="chevron-right" color="muted-foreground" size={18} />
        </Pressable>
      </View>

      <View className="flex-row justify-end gap-2 mt-2 items-center">
        <Button variant="default" onPress={onCancel} disabled={submitting}>
          <Typography>{settingsActionCancel()}</Typography>
        </Button>
        <Button variant="default" disabled={!canExport} onPress={submit}>
          {submitting ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator size="small" />
              <Typography>{workspaceExportingButtonLabel()}</Typography>
            </View>
          ) : (
            <Typography>{workspaceExportConfirmLabel()}</Typography>
          )}
        </Button>
      </View>
    </View>
  );
}
