import { useState } from "react";
import { ActivityIndicator, View } from "react-native";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Typography } from "@/components/ui/typography";
import { BottomSheetTextInput } from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { settingsActionCancel } from "@/features/settings/settingsLabels";
import {
  workspaceConfirmPasswordLabel,
  workspaceConfirmPasswordPlaceholder,
  workspaceExportConfirmLabel,
  workspaceExportPasswordDescription,
  workspaceExportPasswordPlaceholder,
  workspaceExportingButtonLabel,
  workspaceImportConfirmLabel,
  workspaceImportPasswordDescription,
  workspaceImportRecoveryDescription,
  workspaceImportingButtonLabel,
  workspacePasswordFieldLabel,
  workspacePasswordMinLengthError,
  workspacePasswordMismatchError,
  workspacePasswordRequiredError,
  workspaceRecoveryPassphraseFieldLabel,
  workspaceRecoveryPassphrasePlaceholder,
  workspaceRecoveryPassphraseRequiredError,
} from "@/features/workspaces/workspaceModalLabels";

const MIN_PASSWORD_LENGTH = 8;

type ExportFormValues = {
  password: string;
  confirmPassword: string;
};

type ImportFormValues = {
  password: string;
};

type ImportRecoveryFormValues = {
  passphrase: string;
};

type PasswordFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  onBlur: () => void;
  placeholder?: string;
  autoFocus?: boolean;
  onSubmitEditing?: () => void;
  nativeID?: string;
  inBottomSheet?: boolean;
  preventPasswordSave?: boolean;
};

const PasswordField = ({
  inBottomSheet,
  preventPasswordSave,
  ...props
}: PasswordFieldProps) => {
  const oneOffProps = preventPasswordSave
    ? {
        textContentType: "oneTimeCode" as const,
        autoComplete: "one-time-code" as const,
        importantForAutofill: "no" as const,
      }
    : {};
  return inBottomSheet ? (
    <BottomSheetTextInput
      {...props}
      {...oneOffProps}
      secureTextEntry
      autoCapitalize="none"
      autoCorrect={false}
    />
  ) : (
    <Input
      {...props}
      {...oneOffProps}
      secureTextEntry
      autoCapitalize="none"
      autoCorrect={false}
    />
  );
};

type Props =
  | {
      mode: "export";
      description?: string;
      confirmLabel?: string;
      inBottomSheet?: boolean;
      onConfirm: (password: string) => void | Promise<void>;
      onCancel: () => void;
    }
  | {
      mode: "import";
      description?: string;
      confirmLabel?: string;
      errorMessage?: string | null;
      inBottomSheet?: boolean;
      onPasswordChange?: () => void;
      onConfirm: (password: string) => void | Promise<void>;
      onCancel: () => void;
    }
  | {
      mode: "import-recovery";
      description?: string;
      confirmLabel?: string;
      errorMessage?: string | null;
      inBottomSheet?: boolean;
      onPassphraseChange?: () => void;
      onConfirm: (passphrase: string) => void | Promise<void>;
      onCancel: () => void;
    };

export const WorkspacePasswordModal = (props: Props) => {
  const {
    mode,
    description,
    confirmLabel = mode === "export"
      ? workspaceExportConfirmLabel()
      : workspaceImportConfirmLabel(),
    onConfirm,
    onCancel,
  } = props;
  const inBottomSheet = props.inBottomSheet ?? false;

  if (mode === "export") {
    return (
      <ExportPasswordForm
        description={description}
        confirmLabel={confirmLabel}
        inBottomSheet={inBottomSheet}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
  }

  if (mode === "import") {
    return (
      <ImportPasswordForm
        description={description}
        confirmLabel={confirmLabel}
        errorMessage={props.errorMessage}
        inBottomSheet={inBottomSheet}
        onPasswordChange={props.onPasswordChange}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
  }

  if (mode === "import-recovery") {
    return (
      <ImportRecoveryForm
        description={description}
        confirmLabel={confirmLabel}
        errorMessage={props.errorMessage}
        inBottomSheet={inBottomSheet}
        onPassphraseChange={props.onPassphraseChange}
        onConfirm={onConfirm}
        onCancel={onCancel}
      />
    );
  }

  return null;
};

const ExportPasswordForm = ({
  description = workspaceExportPasswordDescription(),
  confirmLabel,
  inBottomSheet,
  onConfirm,
  onCancel,
}: {
  description?: string;
  confirmLabel: string;
  inBottomSheet?: boolean;
  onConfirm: (password: string) => void | Promise<void>;
  onCancel: () => void;
}) => {
  const [submitting, setSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    watch,
    formState: { isValid },
  } = useForm<ExportFormValues>({
    mode: "onChange",
    defaultValues: { password: "", confirmPassword: "" },
  });

  const password = watch("password");

  const submit = handleSubmit(async ({ password: pwd }) => {
    setSubmitting(true);
    try {
      await onConfirm(pwd);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <View className="flex-col gap-4">
      <Typography variant="muted">{description}</Typography>

      <Controller
        control={control}
        name="password"
        rules={{
          validate: (v) =>
            v.length >= MIN_PASSWORD_LENGTH ||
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
              inBottomSheet={inBottomSheet}
              placeholder={workspaceExportPasswordPlaceholder()}
            />
          </View>
        )}
      />

      <Controller
        control={control}
        name="confirmPassword"
        rules={{
          validate: (v) => v === password || workspacePasswordMismatchError(),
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
              inBottomSheet={inBottomSheet}
              placeholder={workspaceConfirmPasswordPlaceholder()}
              onSubmitEditing={submit}
            />
          </View>
        )}
      />

      <View className="flex-row justify-end gap-2 mt-2 items-center">
        <Button variant="default" onPress={onCancel} disabled={submitting}>
          <Typography>{settingsActionCancel()}</Typography>
        </Button>
        <Button
          variant="default"
          disabled={!isValid || submitting}
          onPress={submit}
        >
          {submitting ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator size="small" />
              <Typography>{workspaceExportingButtonLabel()}</Typography>
            </View>
          ) : (
            <Typography>{confirmLabel}</Typography>
          )}
        </Button>
      </View>
    </View>
  );
};

const ImportPasswordForm = ({
  description = workspaceImportPasswordDescription(),
  confirmLabel,
  errorMessage,
  inBottomSheet,
  onPasswordChange,
  onConfirm,
  onCancel,
}: {
  description?: string;
  confirmLabel: string;
  errorMessage?: string | null;
  inBottomSheet?: boolean;
  onPasswordChange?: () => void;
  onConfirm: (password: string) => void | Promise<void>;
  onCancel: () => void;
}) => {
  const [submitting, setSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ImportFormValues>({
    mode: "onChange",
    defaultValues: { password: "" },
  });

  const submit = handleSubmit(async ({ password }) => {
    setSubmitting(true);
    try {
      await onConfirm(password);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <View className="flex-col gap-4">
      <Typography variant="muted">{description}</Typography>

      {errorMessage ? (
        <Typography className="text-foreground-errors" variant="p">
          {errorMessage}
        </Typography>
      ) : null}

      <Controller
        control={control}
        name="password"
        rules={{
          validate: (v) => v.length > 0 || workspacePasswordRequiredError(),
        }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="import-password">
              {workspacePasswordFieldLabel()}
            </Label>
            <PasswordField
              value={value}
              onChangeText={(text) => {
                onPasswordChange?.();
                onChange(text);
              }}
              onBlur={onBlur}
              inBottomSheet={inBottomSheet}
              preventPasswordSave
              autoFocus
              placeholder={workspaceExportPasswordPlaceholder()}
              onSubmitEditing={submit}
            />
          </View>
        )}
      />

      <View className="flex-row justify-end gap-2 mt-2 items-center">
        <Button variant="default" onPress={onCancel} disabled={submitting}>
          <Typography>{settingsActionCancel()}</Typography>
        </Button>
        <Button
          variant="default"
          disabled={!isValid || submitting}
          onPress={submit}
        >
          {submitting ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator size="small" />
              <Typography>{workspaceImportingButtonLabel()}</Typography>
            </View>
          ) : (
            <Typography>{confirmLabel}</Typography>
          )}
        </Button>
      </View>
    </View>
  );
};

const ImportRecoveryForm = ({
  description = workspaceImportRecoveryDescription(),
  confirmLabel,
  errorMessage,
  inBottomSheet,
  onPassphraseChange,
  onConfirm,
  onCancel,
}: {
  description?: string;
  confirmLabel: string;
  errorMessage?: string | null;
  inBottomSheet?: boolean;
  onPassphraseChange?: () => void;
  onConfirm: (passphrase: string) => void | Promise<void>;
  onCancel: () => void;
}) => {
  const [submitting, setSubmitting] = useState(false);
  const {
    control,
    handleSubmit,
    formState: { isValid },
  } = useForm<ImportRecoveryFormValues>({
    mode: "onChange",
    defaultValues: { passphrase: "" },
  });

  const submit = handleSubmit(async ({ passphrase }) => {
    setSubmitting(true);
    try {
      await onConfirm(passphrase);
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <View className="flex-col gap-4">
      <Typography variant="muted">{description}</Typography>

      {errorMessage ? (
        <Typography className="text-foreground-errors" variant="p">
          {errorMessage}
        </Typography>
      ) : null}

      <Controller
        control={control}
        name="passphrase"
        rules={{
          validate: (v) =>
            v.length > 0 || workspaceRecoveryPassphraseRequiredError(),
        }}
        render={({ field: { value, onChange, onBlur } }) => (
          <View className="flex-col gap-1">
            <Label nativeID="import-recovery-passphrase">
              {workspaceRecoveryPassphraseFieldLabel()}
            </Label>
            <PasswordField
              value={value}
              onChangeText={(text) => {
                onPassphraseChange?.();
                onChange(text);
              }}
              onBlur={onBlur}
              inBottomSheet={inBottomSheet}
              preventPasswordSave
              autoFocus
              placeholder={workspaceRecoveryPassphrasePlaceholder()}
              onSubmitEditing={submit}
            />
          </View>
        )}
      />

      <View className="flex-row justify-end gap-2 mt-2 items-center">
        <Button variant="default" onPress={onCancel} disabled={submitting}>
          <Typography>{settingsActionCancel()}</Typography>
        </Button>
        <Button
          variant="default"
          disabled={!isValid || submitting}
          onPress={submit}
        >
          {submitting ? (
            <View className="flex-row items-center gap-2">
              <ActivityIndicator size="small" />
              <Typography>{workspaceImportingButtonLabel()}</Typography>
            </View>
          ) : (
            <Typography>{confirmLabel}</Typography>
          )}
        </Button>
      </View>
    </View>
  );
};
