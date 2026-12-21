export function getGithubRepoUrl() {
  const url = process.env.EXPO_PUBLIC_GITHUB_REPO_URL;
  if (!url) {
    throw new Error("EXPO_PUBLIC_GITHUB_REPO_URL is not set");
  }
  return url;
}
