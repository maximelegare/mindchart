import { View, StyleSheet } from "react-native";
import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { CustomTabBar } from "@/components/layout/tabs/customTabBar";
import { LAYOUT_SIZES } from "@/components/layout/constants";
import { FloatingModal } from "@/components/layout/floatingButton/views";
import { NoteCreationProvider } from "@/features/notes/noteCreation/context/noteCreationContext";
import { AskAiRecordingProvider } from "@/features/askAi/context/askAiRecordingContext";
import { FolderTreeSidebar } from "@/features/contentList/components/folderTree/folderTreeSidebar";
import { PellEditorWarmup } from "@/components/ui/thoughtsEditor";

export const unstable_settings = {
  initialRouteName: "notes",
};

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const topOffset = LAYOUT_SIZES.HEADER_HEIGHT + insets.top;

  return (
    <NoteCreationProvider>
      <AskAiRecordingProvider>
        <View style={styles.root}>
          <PellEditorWarmup />
          <Tabs
            screenOptions={{
              header: () => null,
              headerShown: false,
            }}
            tabBar={(props) => <CustomTabBar {...props} />}
          >
            <Tabs.Screen
              name="index"
              options={{
                href: null,
              }}
            />
            <Tabs.Screen
              name="notes"
              options={{
                title: "Notes",
              }}
            />
            <Tabs.Screen
              name="graph"
              options={{
                title: "Graph",
              }}
            />
          </Tabs>

          <View style={styles.floatingLayer} pointerEvents="box-none">
            <FloatingModal topOffset={topOffset} />
            <FolderTreeSidebar />
          </View>
        </View>
      </AskAiRecordingProvider>
    </NoteCreationProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  floatingLayer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 100,
    elevation: 100,
  },
});
