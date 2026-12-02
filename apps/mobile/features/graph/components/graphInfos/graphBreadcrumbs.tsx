import React, { useMemo } from "react";
import { View } from "react-native";
import { useRouter } from "expo-router";
import { BreadcrumbCrumb, Breadcrumbs } from "@/components/ui/breadcrumbs";
import { useControllers } from "@/api/controllers/useControllers";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import { FolderBreadcrumbCrumb } from "@/features/contentList/features/folderContents/components/folderActionsMenu";
import { folderBreadcrumbRootLabel } from "@/features/notes/shared/ui/folderPickerLabels";
import { folderIdFromGraphTarget } from "@/features/navigation/syncLinkedBreadcrumbs";
import { useGraphStore } from "../../context/graphContext";
import { findNodePath, formatBreadcrumbLabel } from "../../utils/findNodePath";
import { navigateGraphSelection } from "../../utils/focusGraphNode";
import { useCategoryLabelsMap } from "@/features/categories/hooks/useCategoryLabels";
import { areaTintBackground } from "@/features/contentList/data/areaColors";
import { getFolderIdsFromPath } from "@repo/sqlite";

function BreadcrumbsSurface({ children }: { children: React.ReactNode }) {
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("card", colorScheme);

  return (
    <View
      className="min-w-0 overflow-hidden flex-1 flex-row items-center rounded-full"
      style={{ backgroundColor }}
    >
      {children}
    </View>
  );
}

export const GraphBreadcrumbs = () => {
  const hierarchy = useGraphStore((s) => s.breadcrumbHierarchy);
  const activeId = useGraphStore((s) => s.breadcrumbActiveId);
  const graphMode = useGraphStore((s) => s.mode);
  const { setParams } = useRouter();
  const { folders } = useControllers();
  const { data: allFolders = [] } = folders.useFetchAllFoldersQuery({
    enabled: graphMode === "folder",
  });
  const categoryLabels = useCategoryLabelsMap();

  const foldersById = useMemo(
    () => new Map(allFolders.map((folder) => [folder.id, folder])),
    [allFolders]
  );

  const rootLabel = folderBreadcrumbRootLabel();

  const breadcrumbs = useMemo(() => {
    if (!hierarchy) return [{ id: "root", name: rootLabel }];
    const targetId = activeId ?? hierarchy.id ?? "root";
    const path = findNodePath(hierarchy, targetId).map((node, index) => {
      const isSynthetic =
        index === 0 &&
        (node.id === "root" || node.name?.toLowerCase() === "root");
      return {
        id: isSynthetic ? "root" : node.id,
        name: isSynthetic
          ? rootLabel
          : formatBreadcrumbLabel(node, categoryLabels),
      };
    });
    return path.length > 0 ? path : [{ id: "root", name: rootLabel }];
  }, [activeId, categoryLabels, hierarchy, rootLabel]);

  const areaTint = useMemo(() => {
    if (graphMode !== "folder") return undefined;
    const firstFolderCrumb = breadcrumbs.find((item) => item.id !== "root");
    if (!firstFolderCrumb) return undefined;
    const folderId = folderIdFromGraphTarget(firstFolderCrumb.id, hierarchy);
    const folder =
      typeof folderId === "string" ? foldersById.get(folderId) : null;
    if (!folder) return undefined;
    const areaId = getFolderIdsFromPath(folder.path)[0];
    const area = areaId ? foldersById.get(areaId) : folder;
    return areaTintBackground(area?.color);
  }, [breadcrumbs, foldersById, graphMode, hierarchy]);

  const updateGraphParams = (targetId: string) => {
    navigateGraphSelection(targetId, setParams, hierarchy);
  };

  return (
    <BreadcrumbsSurface>
      <Breadcrumbs
        items={breadcrumbs}
        onNavigate={updateGraphParams}
        renderItem={({ item, index, isLast }) => {
          if (graphMode !== "folder") {
            return (
              <BreadcrumbCrumb
                item={item}
                index={index}
                isLast={isLast}
                onNavigate={updateGraphParams}
              />
            );
          }

          const folderId =
            item.id === "root"
              ? null
              : folderIdFromGraphTarget(item.id, hierarchy);
          const folder =
            typeof folderId === "string"
              ? (foldersById.get(folderId) ?? null)
              : null;

          return (
            <FolderBreadcrumbCrumb
              item={item}
              index={index}
              isLast={isLast}
              folder={folder}
              onNavigate={updateGraphParams}
              tint={areaTint}
            />
          );
        }}
      />
    </BreadcrumbsSurface>
  );
};
