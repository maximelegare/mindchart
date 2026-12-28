export function getDiscordServerUrl() {
  const url = process.env.EXPO_PUBLIC_DISCORD_SERVER_URL;
  if (!url) {
    throw new Error("EXPO_PUBLIC_DISCORD_SERVER_URL is not set");
  }
  return url;
}
