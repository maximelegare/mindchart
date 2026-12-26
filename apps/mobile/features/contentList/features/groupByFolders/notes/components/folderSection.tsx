import { CollapsibleContainer } from "@/components/ui/collapsibleContainer";
import { ContentListNotesLayout } from "@/features/contentList/components/contentListLayout";
import { GroupingLabel } from "@/features/contentList/components/labels/groupingLabel";
import { ReactNode, useState } from "react";
import { View } from "react-native";

type FolderSectionProps = {
  name: string;
  children: ReactNode;
  numberOfItems?: number;
};

export const FolderSection = ({
  name,
  numberOfItems,
  children,
}: FolderSectionProps) => {
  const [expanded, setExpanded] = useState(true);
  return (
    <View className="gap-2">
      <GroupingLabel
        numberOfItems={numberOfItems}
        label={name}
        expanded={expanded}
        onPress={() => setExpanded(!expanded)}
      />
      <CollapsibleContainer expanded={expanded}>
        <ContentListNotesLayout>{children}</ContentListNotesLayout>
      </CollapsibleContainer>
    </View>
  );
};
