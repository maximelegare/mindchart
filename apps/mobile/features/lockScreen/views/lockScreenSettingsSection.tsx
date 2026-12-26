import { useCallback, useRef, useState } from "react";
import type { BottomSheetModalMethods } from "@gorhom/bottom-sheet/lib/typescript/types";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetView,
  BottomSheetScrollView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import ListItem from "@/components/ui/list-item";
import { Switch } from "@/components/ui/switch";
import { Typography } from "@/components/ui/typography";
import { useSecuritySettingsPreferences } from "@/features/settings/context/security";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { useAppLock } from "@/features/lockScreen/context/appLockProvider";
import { useLockScreenSettingsUi } from "@/features/lockScreen/context/lockScreenSettingsUiContext";
import { LockScreenSettingsFeature } from "@/features/lockScreen/views/lockScreenSettingsFeature";
import { LockScreenPinSetupFeature } from "@/features/lockScreen/views/lockScreenPinSetupFeature";
import { VerifyPasscode } from "@/features/lockScreen/components/verifyPasscode";
import { SystemLockVerify } from "@/features/lockScreen/components/systemLockVerify";
import { clearAppPin } from "@/features/lockScreen/services/passcodeService";
import {
  SettingsCustomPinSheetTitle,
  getLockScreenModeLabel,
  settingsLockScreenConfirmDeviceLockDescription,
  settingsLockScreenConfirmDeviceLockTitle,
  settingsLockScreenRowLabel,
} from "@/features/lockScreen/lockScreenLabels";

function LockScreenPinSheet({
  onPinConfigured,
}: {
  onPinConfigured?: () => void;
}) {
  const { colorScheme } = useColorScheme();
  const { pinSheetRef, pinSheetSession, clearPinSheetSession } =
    useLockScreenSettingsUi();

  return (
    <BottomSheet>
      <BottomSheetContent
        ref={pinSheetRef}
        enableDynamicSizing={false}
        snapPoints={["100%"]}
        backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
        onChange={(index) => {
          if (index < 0) {
            clearPinSheetSession();
          }
        }}
      >
        <BottomSheetHeader className="bg-background">
          <Typography variant="h3" padding={false}>
            <SettingsCustomPinSheetTitle />
          </Typography>
        </BottomSheetHeader>
        <BottomSheetView
          className="bg-background px-4"
          style={{ minHeight: 520 }}
        >
          {pinSheetSession ? (
            <LockScreenPinSetupFeature
              key={pinSheetSession.sessionId}
              session={pinSheetSession}
              onPinConfigured={onPinConfigured}
            />
          ) : null}
        </BottomSheetView>
      </BottomSheetContent>
    </BottomSheet>
  );
}

export function LockScreenSettingsSection() {
  const { colorScheme } = useColorScheme();
  const lockScreenMode = useSecuritySettingsPreferences(
    (s) => s.lockScreenMode
  );
  const setLockScreenMode = useSecuritySettingsPreferences(
    (s) => s.setLockScreenMode
  );
  const { unlock } = useAppLock();
  const pickerRef = useRef<BottomSheetModalMethods>(null);
  const disableRef = useRef<BottomSheetModalMethods>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const enabled = lockScreenMode !== "off";
  const switchOn = enabled || pickerOpen;

  const disableLock = useCallback(async () => {
    if (lockScreenMode === "customPin") {
      await clearAppPin();
    }
    setLockScreenMode("off");
    unlock();
  }, [lockScreenMode, setLockScreenMode, unlock]);

  const onToggle = useCallback(
    (checked: boolean) => {
      if (checked) {
        setPickerOpen(true);
        pickerRef.current?.present();
        return;
      }
      if (!enabled) return;
      disableRef.current?.present();
    },
    [enabled]
  );

  const closeDisableSheet = useCallback(() => {
    disableRef.current?.dismiss();
  }, []);

  const onDisableVerified = useCallback(() => {
    closeDisableSheet();
    void disableLock();
  }, [closeDisableSheet, disableLock]);

  return (
    <>
      <BottomSheet>
        <ListItem
          surface="none"
          borderBottom={false}
          noChevron
          label={settingsLockScreenRowLabel()}
          description={
            <Typography
              variant="small"
              padding={false}
              style={{
                color: enabled
                  ? hsl("primary", colorScheme)
                  : hsl("muted-foreground", colorScheme),
                marginTop: 2,
              }}
            >
              {getLockScreenModeLabel(lockScreenMode)}
            </Typography>
          }
          itemRight={() => (
            <Switch
              checked={switchOn}
              onCheckedChange={onToggle}
              accessibilityLabel={settingsLockScreenRowLabel()}
            />
          )}
        />
        <BottomSheetContent
          ref={pickerRef}
          stackBehavior="push"
          enableDynamicSizing={false}
          snapPoints={["100%"]}
          backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
          onChange={(index) => {
            if (index < 0) setPickerOpen(false);
          }}
        >
          <BottomSheetHeader className="bg-background">
            <Typography variant="h3" padding={false}>
              {settingsLockScreenRowLabel()}
            </Typography>
          </BottomSheetHeader>
          <BottomSheetScrollView
            className="bg-background px-4"
            contentContainerStyle={{ paddingBottom: 40, gap: 8 }}
          >
            <LockScreenSettingsFeature includeOffOption={false} />
          </BottomSheetScrollView>
        </BottomSheetContent>
      </BottomSheet>

      <BottomSheet>
        <BottomSheetContent
          ref={disableRef}
          enableDynamicSizing={false}
          snapPoints={["100%"]}
          backgroundStyle={{ backgroundColor: hsl("background", colorScheme) }}
        >
          <BottomSheetView className="flex-1 bg-background px-4">
            {lockScreenMode === "customPin" ? (
              <VerifyPasscode
                onVerify={onDisableVerified}
                onCancel={closeDisableSheet}
              />
            ) : (
              <SystemLockVerify
                title={settingsLockScreenConfirmDeviceLockTitle()}
                description={settingsLockScreenConfirmDeviceLockDescription()}
                onVerify={onDisableVerified}
                onCancel={closeDisableSheet}
              />
            )}
          </BottomSheetView>
        </BottomSheetContent>
      </BottomSheet>

      <LockScreenPinSheet />
    </>
  );
}
