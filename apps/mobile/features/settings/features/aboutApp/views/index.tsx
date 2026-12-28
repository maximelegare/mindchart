import { View } from "react-native";
import ListItem from "@/components/ui/list-item";
import { Icon } from "@/components/ui/icons/icon";
import type { IconName } from "@/components/ui/icons/icon-registry";
import { SettingsGroupTitle } from "@/features/settings/components/settingsGroupTitle";
import { AppVersionFeature } from "../features/appVersion";
import { openExternalURL } from "@/features/settings/utils/openEternalUrl";
import { getWebsiteUrl } from "../utils/getWebsiteUrl";
import {
  SettingsAppGroupTitle,
  SettingsSocialsGroupTitle,
  settingsDiscordRowLabel,
  settingsGithubRowLabel,
  settingsWebsiteRowLabel,
} from "@/features/settings/settingsLabels";
import { getGithubRepoUrl } from "../utils/getGithubRepoUrl";
import { getDiscordServerUrl } from "../utils/getDiscordServerUrl";

function ExternalLinkRow({
  label,
  url,
  borderBottom,
  icon,
}: {
  label: string;
  url: string;
  borderBottom?: boolean;
  icon?: IconName;
}) {
  return (
    <ListItem
      surface="none"
      label={label}
      noChevron
      borderBottom={borderBottom}
      onPress={() => openExternalURL(url)}
      itemLeft={
        icon
          ? () => <Icon name={icon} color="foreground" size={18} />
          : undefined
      }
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
          icon="globe"
          label={settingsWebsiteRowLabel()}
          url={getWebsiteUrl()}
        />
        <ExternalLinkRow
          icon="github"
          label={settingsGithubRowLabel()}
          url={getGithubRepoUrl()}
        />
        <ExternalLinkRow
          icon="discord"
          label={settingsDiscordRowLabel()}
          url={getDiscordServerUrl()}
          borderBottom={false}
        />
      </View>
      <View>
        <SettingsGroupTitle>
          <SettingsAppGroupTitle />
        </SettingsGroupTitle>
        <AppVersionFeature />
      </View>
    </View>
  );
}
