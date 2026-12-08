import { PageContainer } from "@/components/layout/page/pageContainer";
import { OptionsBar } from "@/features/contentList/components/optionsBar/components/optionsBar";
import { ContentListFeature } from "@/features/contentList/views";
import { SearchFeature } from "@/features/search/views";

export const NotesListPage = () => {
  return (
    <PageContainer
      showMenu={true}
      optionsHeader={<OptionsBar />}
      headerVariant="stack"
      collapsingHeader
      buttons={[<SearchFeature />]}
    >
      <ContentListFeature />
    </PageContainer>
  );
};
