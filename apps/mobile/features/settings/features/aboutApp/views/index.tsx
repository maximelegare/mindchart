import { View } from "react-native";
import ListItem from "@/components/ui/list-item";
import { Icon } from "@/components/ui/icons/icon";
import { SpaceFiller } from "@/components/ui/spaceFiller";
import { SettingsGroupTitle } from "@/features/settings/components/settingsGroupTitle";
import { AppVersionFeature } from "../features/appVersion";
import { openExternalURL } from "@/features/settings/utils/openEternalUrl";
import { getWebsiteUrl } from "../utils/getWebsiteUrl";
import {
  SettingsAppGroupTitle,
  SettingsSocialsGroupTitle,
  settingsReleasesRowLabel,
  settingsWebsiteRowLabel,
} from "@/features/settings/settingsLabels";
import { getGithubRepoUrl } from "../utils/getGithubRepoUrl";

function ExternalLinkRow({
  label,
  url,
  borderBottom,
}: {
  label: string;
  url: string;
  borderBottom?: boolean;
}) {
  return (
    <ListItem
      surface="none"
      label={label}
      noChevron
      borderBottom={borderBottom}
      onPress={() => openExternalURL(url)}
      itemRight={() => (
        <Icon
          name="square-arrow-up-right-exit"
          color="muted-foreground"
          size={20}
        />
      )}
    />
  );
}

export function AboutAppFeature() {
  return (
    <View className="flex-col gap-6">
      <View>
        <SettingsGroupTitle>
          <SettingsSocialsGroupTitle />
        </SettingsGroupTitle>
        <ExternalLinkRow
          label={settingsWebsiteRowLabel()}
          url={getWebsiteUrl()}
        />
        <ExternalLinkRow
          label={settingsReleasesRowLabel()}
          url={getGithubRepoUrl()}
          borderBottom={false}
        />
      </View>
      <View>
        <SettingsGroupTitle>
          <SettingsAppGroupTitle />
        </SettingsGroupTitle>
        <AppVersionFeature />
      </View>
      <SpaceFiller
        sizes={{
          marginBottom: ["TAB_BAR_HEIGHT", 20],
        }}
      />
    </View>
  );
}
