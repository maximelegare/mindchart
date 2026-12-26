import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui/typography";
import { useRouter } from "expo-router";
import React from "react";
import { View } from "react-native";
import {
  MoreOptionsMenu,
  MoreOptionsMenuProps,
} from "../header/moreOptions/moreOptionsMenu";
import { IconName } from "@/components/ui/icons/icon-registry";
import { useAppSidebarStore } from "@/components/layout/sidebar/appSidebarStore";
import { appSidebarMenuAccessibilityLabel } from "@/components/layout/sidebar/appSidebarLabels";
import { settingsPageTitleString } from "@/features/settings/settingsLabels";

type HeaderContentProps = {
  title?: React.ReactNode;
  subtitle?: {
    text: string;
    icon?: IconName;
  };
  /** Replaces the default subtitle row when provided. */
  subtitleContent?: React.ReactNode;
  hideBackButton?: boolean;
  /** Menu button on the left that opens the app sidebar. */
  showMenu?: boolean;
  /** Actions rendered on the left, after the back button when it is shown. */
  leftButtons?: React.ReactNode[];
  /** Header action buttons. Logic stays with the caller; this only renders them. */
  buttons?: React.ReactNode[];
  moreOptionsMenu?: {
    links: MoreOptionsMenuProps["links"];
    state: { open: boolean; setOpen: (open: boolean) => void };
    trigger?: MoreOptionsMenuProps["trigger"];
    currentWorkspace?: boolean;
  };
};

export const HeaderContent = ({
  title,
  hideBackButton = false,
  leftButtons,
  buttons,
  moreOptionsMenu,
  showMenu = false,
  subtitle,
  subtitleContent,
}: HeaderContentProps) => {
  const { links, state, trigger, currentWorkspace } = moreOptionsMenu ?? {};
  const { back, push } = useRouter();
  const setSidebarOpen = useAppSidebarStore((s) => s.setOpen);

  return (
    <View className="w-full flex-row items-center justify-between">
      <View
        className="min-w-0 flex-1 flex-row items-center"
        collapsable={false}
      >
        {showMenu ? (
          <Button
            variant="ghost"
            size="icon"
            onPress={() => setSidebarOpen(true)}
            accessibilityLabel={appSidebarMenuAccessibilityLabel()}
          >
            <Icon color="popover-foreground" name="menu" />
          </Button>
        ) : null}
        {!hideBackButton && (
          <Button variant="ghost" size="icon" onPress={() => back()}>
            <Icon color="popover-foreground" name="arrow-left" />
          </Button>
        )}
        {leftButtons && leftButtons.length > 0 && (
          <View className="flex-row items-center" collapsable={false}>
            {leftButtons.map((button, index) => (
              <React.Fragment key={index}>{button}</React.Fragment>
            ))}
          </View>
        )}
        <View
          className={
            !title && subtitleContent
              ? "min-w-0 flex-1 justify-center"
              : "min-w-0 flex-1"
          }
        >
          {title ? (
            <Typography
              variant="h3"
              numberOfLines={1}
              padding={false}
              className="shrink text-popover-foreground font-light"
            >
              {title}
            </Typography>
          ) : null}
          {subtitleContent ? (
            <View className="self-start">{subtitleContent}</View>
          ) : subtitle ? (
            <View className="flex-row items-center gap-1 mr-1">
              {subtitle.icon && (
                <Icon
                  size={12}
                  color="popover-foreground"
                  name={subtitle.icon}
                />
              )}
              <Typography
                variant="h4"
                numberOfLines={1}
                className="shrink text-sm text-popover-foreground leading-tight"
              >
                {subtitle.text}
              </Typography>
            </View>
          ) : null}
        </View>
      </View>
      <View
        className="shrink-0 flex-row items-center gap-1"
        collapsable={false}
      >
        <View className="flex-row items-center" collapsable={false}>
          {buttons?.map((button, index) => (
            <React.Fragment key={index}>{button}</React.Fragment>
          ))}
        </View>
        {showMenu ? (
          <Button
            variant="ghost"
            size="icon"
            onPress={() => push("/settings")}
            accessibilityLabel={settingsPageTitleString()}
          >
            <Icon color="popover-foreground" name="settings" />
          </Button>
        ) : links && state ? (
          <MoreOptionsMenu
            links={links}
            state={state}
            trigger={trigger}
            currentWorkspace={currentWorkspace}
          />
        ) : null}
      </View>
    </View>
  );
};
