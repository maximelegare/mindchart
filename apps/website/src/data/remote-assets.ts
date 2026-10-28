/**
 * UploadThing CDN URLs for marketing/site media.
 * Upload with `yarn workspace website upload-asset <file>`, then paste the
 * printed `ufsUrl` here and reference it from pages or components.
 */
export const remoteAssets = {
  hero: "https://3mkyasjesw.ufs.sh/f/89TAH1N2LdClu0uOXra03Z1gfonNvYbjUBPeayptFxDIOXMm",
} as const satisfies Record<string, string>;
