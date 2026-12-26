import { TouchableOpacity, View } from "react-native";
import { Icon } from "@/components/ui/icons/icon";
import {
  EditNoteSaveAccessibilityLabel,
  getDiscardNoteAccessibilityLabel,
} from "@/features/notes/noteDetails/noteDetailsLabels";

type NoteEditorHeaderActionsProps = {
  onConfirm: () => void;
  onDeny: () => void;
  disabled?: boolean;
  confirmDisabled?: boolean;
  /** Preview/new delete the note; editing an existing note discards edits. */
  denyVariant?: "delete" | "discard";
};

export function NoteEditorHeaderActions({
  onConfirm,
  onDeny,
  disabled,
  confirmDisabled,
  denyVariant = "discard",
}: NoteEditorHeaderActionsProps) {
  const confirmDisabledState = disabled || confirmDisabled;

  return (
    <View className="flex-row items-center gap-2 ml-2" collapsable={false}>
      <TouchableOpacity
        onPress={onConfirm}
        disabled={confirmDisabledState}
        activeOpacity={0.6}
        accessibilityRole="button"
        accessibilityLabel={EditNoteSaveAccessibilityLabel()}
        style={{
          width: 40,
          height: 40,
          alignItems: "center",
          justifyContent: "center",
          opacity: confirmDisabledState ? 0.5 : 1,
        }}
      >
        <Icon name="circle-check" color="primary" size={38} />
      </TouchableOpacity>
      <TouchableOpacity
        onPress={onDeny}
        disabled={disabled}
        activeOpacity={0.6}
        accessibilityRole="button"
        accessibilityLabel={getDiscardNoteAccessibilityLabel(denyVariant)}
        style={{
          width: 40,
          height: 40,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.5 : 1,
        }}
      >
        <Icon name="circle-x" color="foreground-errors" size={38} />
      </TouchableOpacity>
    </View>
  );
}
