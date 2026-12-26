import React, {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { View } from "react-native";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetScrollView,
  useBottomSheet,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  ImportWorkspaceFlowModal,
  type ImportFlowStep,
  type ImportPayload,
} from "./workspaceImportFlowModal";
import type { WorkspaceFormValues } from "@/features/workspaces/features/manageWorkspaces/components/workspaceEdit";
import type { Workspace } from "@/features/workspaces/context/workspacesContext";
import {
  workspaceImportModalTitle,
  workspaceImportNewWorkspaceModalTitle,
  workspaceImportOverwriteModalTitle,
} from "@/features/workspaces/workspaceModalLabels";

type ImportResult = {
  success: boolean;
  workspace?: Workspace;
  canceled?: boolean;
  error?: unknown;
};

type WorkspaceImportSheetOptions = {
  zipUri: string;
  hasActiveWorkspace: boolean;
  activeWorkspaceName: string;
  importErrorMessage: (error: unknown) => string;
  onCancel: () => void;
  onComplete: (result: ImportResult) => void;
  onApplyNew: (
    payload: ImportPayload,
    details: WorkspaceFormValues
  ) => Promise<Workspace>;
  onApplyOverwrite: (payload: ImportPayload) => Promise<Workspace>;
};

type WorkspaceImportSheetContextType = {
  openWorkspaceImportSheet: (options: WorkspaceImportSheetOptions) => void;
  closeWorkspaceImportSheet: () => void;
};

const WorkspaceImportSheetContext =
  createContext<WorkspaceImportSheetContextType | null>(null);
const workspaceImportSheetRef =
  React.createRef<WorkspaceImportSheetContextType>();

const titleForStep = (step: ImportFlowStep) => {
  if (step === "newWorkspace") return workspaceImportNewWorkspaceModalTitle();
  if (step === "confirmOverwrite") {
    return workspaceImportOverwriteModalTitle();
  }
  return workspaceImportModalTitle();
};

const iconForStep = (step: ImportFlowStep): IconName => {
  if (step === "newWorkspace") return "plus";
  return "import";
};

export const WorkspaceImportSheetProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const bottomSheet = useBottomSheet();
  const { colorScheme } = useColorScheme();
  const [active, setActive] = useState(false);
  const [step, setStep] = useState<ImportFlowStep>("extracting");
  const [options, setOptions] = useState<WorkspaceImportSheetOptions | null>(
    null
  );
  const optionsRef = useRef<WorkspaceImportSheetOptions | null>(null);
  const completedRef = useRef(false);

  const closeWorkspaceImportSheet = useCallback(() => {
    bottomSheet.close();
  }, [bottomSheet]);

  const openWorkspaceImportSheet = useCallback(
    (next: WorkspaceImportSheetOptions) => {
      completedRef.current = false;
      optionsRef.current = next;
      setOptions(next);
      setStep("extracting");
      setActive(true);
      setTimeout(() => {
        bottomSheet.open();
      }, 50);
    },
    [bottomSheet]
  );

  React.useEffect(() => {
    const value = { openWorkspaceImportSheet, closeWorkspaceImportSheet };
    workspaceImportSheetRef.current = value;
    return () => {
      workspaceImportSheetRef.current = null;
    };
  }, [closeWorkspaceImportSheet, openWorkspaceImportSheet]);

  const handleDismiss = useCallback(() => {
    const current = optionsRef.current;
    setActive(false);
    setOptions(null);
    optionsRef.current = null;
    if (!completedRef.current) {
      current?.onCancel();
    }
  }, []);

  const current = options ?? optionsRef.current;
  const sheetLocked =
    step === "extracting" || step === "decrypting" || step === "applying";

  return (
    <WorkspaceImportSheetContext.Provider
      value={{ openWorkspaceImportSheet, closeWorkspaceImportSheet }}
    >
      {children}
      <BottomSheet>
        <BottomSheetContent
          ref={bottomSheet.ref}
          style={{ zIndex: 200 }}
          snapPoints={["100%"]}
          enableDynamicSizing={false}
          enablePanDownToClose={!sheetLocked}
          enableContentPanningGesture={false}
          backgroundStyle={{
            backgroundColor: hsl("background", colorScheme),
          }}
          onDismiss={handleDismiss}
        >
          {active && current ? (
            <>
              <BottomSheetHeader
                className="bg-background"
                closeButton={!sheetLocked}
                onDismiss={sheetLocked ? undefined : closeWorkspaceImportSheet}
              >
                <View className="flex-row items-center gap-2">
                  <Icon name={iconForStep(step)} color="foreground" size={18} />
                  <Typography variant="h3">{titleForStep(step)}</Typography>
                </View>
              </BottomSheetHeader>
              <BottomSheetScrollView
                className="bg-background px-4"
                contentContainerStyle={{ paddingBottom: 40, gap: 8 }}
                keyboardShouldPersistTaps="handled"
              >
                <ImportWorkspaceFlowModal
                  zipUri={current.zipUri}
                  hasActiveWorkspace={current.hasActiveWorkspace}
                  activeWorkspaceName={current.activeWorkspaceName}
                  importErrorMessage={current.importErrorMessage}
                  inBottomSheet
                  onStepChange={setStep}
                  onCancel={closeWorkspaceImportSheet}
                  onComplete={(result) => {
                    completedRef.current = true;
                    current.onComplete(result);
                    closeWorkspaceImportSheet();
                  }}
                  onApplyNew={current.onApplyNew}
                  onApplyOverwrite={current.onApplyOverwrite}
                />
              </BottomSheetScrollView>
            </>
          ) : null}
        </BottomSheetContent>
      </BottomSheet>
    </WorkspaceImportSheetContext.Provider>
  );
};

export const useWorkspaceImportSheet = () => {
  const context = useContext(WorkspaceImportSheetContext);
  if (context) return context;
  if (workspaceImportSheetRef.current) return workspaceImportSheetRef.current;
  throw new Error(
    "useWorkspaceImportSheet must be used inside WorkspaceImportSheetProvider"
  );
};
