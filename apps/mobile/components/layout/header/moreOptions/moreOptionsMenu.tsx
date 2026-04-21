import React from "react";
import { TouchableOpacity, View } from "react-native";
import { useRouter, Href } from "expo-router";

// Reanimated
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from "react-native-reanimated";

// Local UI Components
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/ui/icons/icon";
import { Typography } from "@/components/ui";

// Primitives & Types
import { IconName } from "@/components/ui/icons/icon-registry";
import {
  BottomSheet,
  BottomSheetHeader,
  BottomSheetContent,
  BottomSheetOpenTrigger,
  BottomSheetView,
} from "@/components/primitives/bottomSheet/bottom-sheet.native";

// --- Types ---

type MoreOptionsMenuLinkBase = {
  label: string;
  icon: IconName;
};

type MoreOptionsMenuHrefLink = MoreOptionsMenuLinkBase & {
  href: Href;
  component?: never;
};

type MoreOptionsMenuComponentLink = MoreOptionsMenuLinkBase & {
  component: React.ReactNode;
  href?: never;
};

export type MoreOptionsMenuLink =
  | MoreOptionsMenuHrefLink
  | MoreOptionsMenuComponentLink;

export type MoreOptionsMenuProps = {
  links: MoreOptionsMenuLink[];
  state: { open: boolean; setOpen: (open: boolean) => void };
};

// --- Component ---

export function MoreOptionsMenu({
  links,
  state: { open, setOpen },
}: MoreOptionsMenuProps) {
  const router = useRouter();

  // Shared value to control visibility on the UI thread
  const menuOpacity = useSharedValue(1);

  // Animated style applied to the inner container
  const animatedMenuOpacity = useAnimatedStyle(() => ({
    opacity: menuOpacity.value,
  }));

  const CustomEntering = () => {
    "worklet";
    return {
      initialValues: {
        transform: [{ translateY: -30 }],
        opacity: 0,
      },
      animations: {
        transform: [
          {
            translateY: withSpring(-5, {
              damping: 12,
              stiffness: 250,
              mass: 0.6,
            }),
          },
        ],
        opacity: withTiming(1, { duration: 100 }),
      },
    };
  };

  const hideMenu = () => {
    menuOpacity.value = withTiming(0, {
      duration: 150,
      easing: Easing.out(Easing.quad),
    });
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      // Ensure it's visible whenever we start the opening process
      menuOpacity.value = 1;
    }
    setOpen(isOpen);
  };

  if (!links || links.length === 0) return null;

  return (
    <DropdownMenu
      open={open}
      onOpenChange={handleOpenChange}
      className="relative"
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="w-14 absolute right-0 -bottom-3"
        >
          <Icon name="ellipsis-vertical" size={24} color="background" />
        </Button>
      </DropdownMenuTrigger>

      {open && (
        <DropdownMenuContent
          forceMount
          className="w-44 border-none bg-transparent shadow-none top-[-5px] absolute"
          side="bottom"
          align="end"
        >
          {/* This Animated.View is the key. By wrapping the content here, 
              we control the opacity of the rendered pixels directly.
          */}
          <Animated.View style={[{ flex: 1 }, animatedMenuOpacity]}>
            <View style={{ paddingTop: 3 }}>
              <Animated.View
                entering={CustomEntering}
                className="bg-popover rounded-3xl border border-border"
              >
                <DropdownMenuGroup className="overflow-hidden my-1">
                  {links.map((link, index) => (
                    <React.Fragment key={link.label}>
                      {link.href !== undefined ? (
                        <DropdownMenuItem
                          className="px-3 flex-row gap-3 items-center"
                          onPress={() => {
                            hideMenu();
                            setOpen(false);
                            setTimeout(() => router.push(link.href), 150);
                          }}
                        >
                          <Icon name={link.icon} size={18} color="background" />
                          <Typography>{link.label}</Typography>
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem className="px-3">
                          <BottomSheet>
                            <BottomSheetOpenTrigger asChild>
                              <TouchableOpacity
                                className="flex-row items-center gap-3 w-full"
                                onPress={() => {
                                  // Hide the menu instead of closing it to keep the bottom sheet context opened
                                  hideMenu();
                                }}
                              >
                                <Icon
                                  size={18}
                                  name={link.icon}
                                  color="background"
                                />
                                <Typography>{link.label}</Typography>
                              </TouchableOpacity>
                            </BottomSheetOpenTrigger>

                            <BottomSheetContent
                              snapPoints={["100%"]}
                              index={0}
                              enableContentPanningGesture={false}
                            >
                              <BottomSheetView className="flex-1 gap-5 pt-6 bg-background">
                                <BottomSheetHeader
                                  className="bg-background gap-2"
                                  onDismiss={() => setOpen(false)}
                                >
                                  <View className="flex-row justify-start items-center gap-2">
                                    <Icon name={link.icon} color="foreground" />
                                    <Typography variant="h3">
                                      {link.label}
                                    </Typography>
                                  </View>
                                </BottomSheetHeader>

                                {link.component}
                              </BottomSheetView>
                            </BottomSheetContent>
                          </BottomSheet>
                        </DropdownMenuItem>
                      )}
                      {index !== links.length - 1 && <DropdownMenuSeparator />}
                    </React.Fragment>
                  ))}
                </DropdownMenuGroup>
              </Animated.View>
            </View>
          </Animated.View>
        </DropdownMenuContent>
      )}
    </DropdownMenu>
  );
}
