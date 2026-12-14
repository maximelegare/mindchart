import React from "react";
import { Pressable, View } from "react-native";
import { Typography } from "@/components/ui/typography";
import { useColorScheme } from "@/lib/useColorScheme";
import { hsl } from "@/utils/hsl";
import {
  parseAskAiCommand,
  type AskAiCommandToken as AskAiCommandTokenValue,
} from "../data/askAiCommands";
import {
  askAiCommandCreateNoteLabel,
  askAiCommandRetrieveLabel,
} from "../labels/askAiLabels";

export const commandTokenLabel = (token: AskAiCommandTokenValue) =>
  token === "/retrieve_content"
    ? askAiCommandRetrieveLabel()
    : askAiCommandCreateNoteLabel();

export const AskAiCommandToken = ({
  token,
  onPress,
}: {
  token: AskAiCommandTokenValue;
  onPress?: () => void;
}) => {
  const { colorScheme } = useColorScheme();
  const backgroundColor = hsl("muted", colorScheme).replace(
    /^hsl\((.+)\)$/,
    "hsla($1, 0.35)"
  );

  const body = (
    <View
      className="self-start px-2.5 py-1"
      style={{ backgroundColor, borderRadius: 8 }}
    >
      <Typography
        variant="span"
        style={{
          color: hsl("foreground", colorScheme),
          fontFamily: "QuicksandBold",
          fontSize: 14,
          lineHeight: 18,
          includeFontPadding: false,
        }}
      >
        {commandTokenLabel(token)}
      </Typography>
    </View>
  );

  if (!onPress) {
    return <View className="mb-1 self-start">{body}</View>;
  }

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={commandTokenLabel(token)}
      className="mb-1 self-start"
    >
      {body}
    </Pressable>
  );
};

export const AskAiCommandMessageText = ({
  content,
  className,
}: {
  content: string;
  className?: string;
}) => {
  const parsed = parseAskAiCommand(content);
  if (!parsed.command) {
    return (
      <Typography className={className} style={{ maxWidth: "100%" }}>
        {content}
      </Typography>
    );
  }

  return (
    <View style={{ maxWidth: "100%" }}>
      <AskAiCommandToken token={parsed.command.token} />
      {parsed.content ? (
        <Typography className={className} style={{ maxWidth: "100%" }}>
          {parsed.content}
        </Typography>
      ) : null}
    </View>
  );
};
