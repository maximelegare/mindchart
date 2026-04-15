import React from "react";
import { ScrollView, TouchableOpacity, View } from "react-native";
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetOpenTrigger,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";
import { Typography } from "@/components/ui";
// import { useBottomSheetModal } from "@gorhom/bottom-sheet";

export const NoteEditor = () => {
  //   const { dismiss } = useBottomSheetModal();

  return (
    <>
      <BottomSheet>
        <BottomSheetOpenTrigger asChild className="w-fit">
          <TouchableOpacity className="rounded-full px-2 pw-1 flex-row items-center gap-2 bg-muted absolute w-fit">
            <Typography variant="h4" className="text-foreground">
              Note Editor
            </Typography>
          </TouchableOpacity>
        </BottomSheetOpenTrigger>
        <BottomSheetContent
          style={{ zIndex: 100 }}
          enablePanDownToClose={true}
          enableContentPanningGesture={false}
        >
          <BottomSheetView
            className="gap-5 pt-6 bg-background"
            style={{ left: 19 }}
          >
            <BottomSheetHeader className="bg-background">
              <Typography className="text-foreground text-xl font-bold  pb-1">
                Categories
              </Typography>
            </BottomSheetHeader>
            <ScrollView style={{ maxHeight: 300 }}>
              <View className="flex flex-col w-full flex-wrap gap-2">
                <Typography>Note Editor</Typography>
              </View>
            </ScrollView>
          </BottomSheetView>
        </BottomSheetContent>
      </BottomSheet>
    </>
  );
};
