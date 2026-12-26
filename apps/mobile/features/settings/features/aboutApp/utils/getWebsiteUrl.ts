export function getWebsiteUrl() {
  const url = process.env.EXPO_PUBLIC_WEBSITE_URL;
  if (!url) {
    throw new Error("EXPO_PUBLIC_WEBSITE_URL is not set");
  }
  return url;
}
