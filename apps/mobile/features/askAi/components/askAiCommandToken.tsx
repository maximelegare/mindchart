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
  tone = "default",
}: {
  token: AskAiCommandTokenValue;
  onPress?: () => void;
  tone?: "default" | "user";
}) => {
  const { colorScheme } = useColorScheme();
  const isUser = tone === "user";
  const body = (
    <View
      className="self-start"
      style={{
        borderRadius: isUser ? 6 : 8,
        paddingHorizontal: isUser ? 7 : 10,
        paddingVertical: isUser ? 2 : 4,
        backgroundColor: isUser
          ? "hsl(0, 0%, 24%)"
          : hsl("muted", colorScheme).replace(
              /^hsl\((.+)\)$/,
              "hsla($1, 0.35)"
            ),
      }}
    >
      <Typography
        variant="span"
        style={{
          color: isUser
            ? hsl("primary-foreground", colorScheme)
            : hsl("foreground", colorScheme),
          fontFamily: "QuicksandBold",
          fontSize: isUser ? 12 : 14,
          lineHeight: isUser ? 15 : 18,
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
      <AskAiCommandToken token={parsed.command.token} tone="user" />
      {parsed.content ? (
        <Typography className={className} style={{ maxWidth: "100%" }}>
          {parsed.content}
        </Typography>
      ) : null}
    </View>
  );
};
