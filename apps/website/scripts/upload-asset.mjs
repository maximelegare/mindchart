import { readFile } from "node:fs/promises";
import path from "node:path";
import { UTApi, UTFile } from "uploadthing/server";

const filePath = process.argv[2];

if (!filePath) {
  console.error("Usage: yarn workspace website upload-asset <file>");
  process.exit(1);
}

const token = process.env.UPLOADTHING_TOKEN;

if (!token) {
  console.error(
    "Missing UPLOADTHING_TOKEN. Copy apps/website/.env.example to apps/website/.env and add your token.",
  );
  process.exit(1);
}

const absolute = path.resolve(filePath);
const buffer = await readFile(absolute);
const file = new UTFile([buffer], path.basename(absolute));
const utapi = new UTApi({ token });
const result = await utapi.uploadFiles(file);

if (result.error) {
  console.error(result.error.message ?? result.error);
  process.exit(1);
}

console.log(result.data.ufsUrl);
console.log(`key: ${result.data.key}`);
