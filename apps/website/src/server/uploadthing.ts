import { createUploadthing, UTApi, type FileRouter } from "uploadthing/server";

const f = createUploadthing();

export const utapi = new UTApi({
  token: import.meta.env.UPLOADTHING_TOKEN,
});

export const ourFileRouter = {
  imageUploader: f({
    image: {
      maxFileSize: "8MB",
      maxFileCount: 8,
    },
  })
    .middleware(async () => ({ kind: "website-asset" as const }))
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl,
      name: file.name,
      key: file.key,
    })),

  videoUploader: f({
    video: {
      maxFileSize: "64MB",
      maxFileCount: 4,
    },
  })
    .middleware(async () => ({ kind: "website-asset" as const }))
    .onUploadComplete(async ({ file }) => ({
      url: file.ufsUrl,
      name: file.name,
      key: file.key,
    })),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
