/**
 * UploadThing CDN URLs for marketing/site media.
 * Upload with `yarn workspace website upload-asset <file>`, then paste the
 * printed `ufsUrl` here and reference it from pages or components.
 */
export const remoteAssets = {
  hero: "https://3mkyasjesw.ufs.sh/f/89TAH1N2LdClsi7bq8HezuaB2kv0ZLibVjpRt7smWFAwSrqN",
  aiFeature:
    "https://3mkyasjesw.ufs.sh/f/89TAH1N2LdCljKkUJZQ8PeTxSavqrRi3BG02JhI1gQEFCwnZ",
  coreConcepts_thoughts:
    "https://3mkyasjesw.ufs.sh/f/89TAH1N2LdClsi7bq8HezuaB2kv0ZLibVjpRt7smWFAwSrqN",
  graphCategories:
    "https://3mkyasjesw.ufs.sh/f/89TAH1N2LdClsi7bq8HezuaB2kv0ZLibVjpRt7smWFAwSrqN",
} as const satisfies Record<string, string>;
