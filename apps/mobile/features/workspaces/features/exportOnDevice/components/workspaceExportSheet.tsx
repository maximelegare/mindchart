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
  BottomSheetView,
  useBottomSheet,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import type { Workspace } from "@/features/workspaces/context/workspacesContext";
import { workspaceExportSheetTitle } from "@/features/workspaces/workspaceModalLabels";
import {
  defaultWorkspaceExportName,
  pickExportDestination,
  type ExportDestination,
} from "../data/exportDestination";
import { WorkspaceExportForm } from "./workspaceExportForm";

type WorkspaceExportSheetOptions = {
  workspace: Workspace;
  onExport: (values: {
    fileName: string;
    password: string;
    destination: ExportDestination;
  }) => void | Promise<void>;
};

type WorkspaceExportSheetContextType = {
  openWorkspaceExportSheet: (options: WorkspaceExportSheetOptions) => void;
  closeWorkspaceExportSheet: () => void;
};

const WorkspaceExportSheetContext =
  createContext<WorkspaceExportSheetContextType | null>(null);
const workspaceExportSheetRef =
  React.createRef<WorkspaceExportSheetContextType>();

export const WorkspaceExportSheetProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const sheet = useBottomSheet();
  const { colorScheme } = useColorScheme();
  const [active, setActive] = useState(false);
  const [options, setOptions] = useState<WorkspaceExportSheetOptions | null>(
    null
  );
  const [destination, setDestination] = useState<ExportDestination | null>(
    null
  );
  const optionsRef = useRef<WorkspaceExportSheetOptions | null>(null);
  const pickingFolderRef = useRef(false);

  const closeWorkspaceExportSheet = useCallback(() => {
    sheet.close();
  }, [sheet]);

  const openWorkspaceExportSheet = useCallback(
    (next: WorkspaceExportSheetOptions) => {
      optionsRef.current = next;
      setOptions(next);
      setDestination(null);
      pickingFolderRef.current = false;
      setActive(true);
      setTimeout(() => {
        sheet.open();
      }, 50);
    },
    [sheet]
  );

  const chooseFolder = useCallback(async () => {
    pickingFolderRef.current = true;
    try {
      const next = await pickExportDestination();
      if (next) setDestination(next);
    } finally {
      setActive(true);
      sheet.open();
      setTimeout(() => {
        pickingFolderRef.current = false;
      }, 400);
    }
  }, [sheet]);

  React.useEffect(() => {
    const value = { openWorkspaceExportSheet, closeWorkspaceExportSheet };
    workspaceExportSheetRef.current = value;
    return () => {
      workspaceExportSheetRef.current = null;
    };
  }, [closeWorkspaceExportSheet, openWorkspaceExportSheet]);

  const handleDismiss = useCallback(() => {
    if (pickingFolderRef.current) return;
    setActive(false);
    setOptions(null);
    optionsRef.current = null;
    setDestination(null);
  }, []);

  const current = options ?? optionsRef.current;

  return (
    <WorkspaceExportSheetContext.Provider
      value={{ openWorkspaceExportSheet, closeWorkspaceExportSheet }}
    >
      {children}
      <BottomSheet>
        <BottomSheetContent
          ref={sheet.ref}
          style={{ zIndex: 200 }}
          snapPoints={["100%"]}
          enableDynamicSizing={false}
          stackBehavior="push"
          enablePanDownToClose
          enableContentPanningGesture={false}
          backgroundStyle={{
            backgroundColor: hsl("background", colorScheme),
          }}
          onDismiss={handleDismiss}
        >
          {active && current ? (
            <BottomSheetView className="flex-1 h-full gap-4 bg-background">
              <BottomSheetHeader
                className="bg-background"
                onDismiss={closeWorkspaceExportSheet}
              >
                <View className="flex-row items-center gap-2">
                  <Icon name="download" color="foreground" size={18} />
                  <Typography variant="h3">
                    {workspaceExportSheetTitle()}
                  </Typography>
                </View>
              </BottomSheetHeader>
              <View className="flex-1 px-4 pb-6">
                <WorkspaceExportForm
                  initialFileName={defaultWorkspaceExportName(
                    current.workspace.name
                  )}
                  destination={destination}
                  onChooseFolder={() => {
                    void chooseFolder();
                  }}
                  onCancel={closeWorkspaceExportSheet}
                  onExport={async (values) => {
                    await current.onExport(values);
                  }}
                />
              </View>
            </BottomSheetView>
          ) : (
            <BottomSheetView className="flex-1 h-full bg-background">
              <View />
            </BottomSheetView>
          )}
        </BottomSheetContent>
      </BottomSheet>
    </WorkspaceExportSheetContext.Provider>
  );
};

export const useWorkspaceExportSheet = () => {
  const context = useContext(WorkspaceExportSheetContext);
  if (context) return context;
  if (workspaceExportSheetRef.current) return workspaceExportSheetRef.current;
  throw new Error(
    "useWorkspaceExportSheet must be used inside WorkspaceExportSheetProvider"
  );
};
