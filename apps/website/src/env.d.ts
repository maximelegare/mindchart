/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly UPLOADTHING_TOKEN: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
