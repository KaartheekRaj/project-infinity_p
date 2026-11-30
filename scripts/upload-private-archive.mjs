import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

const root = path.resolve("Insta_feed/json_format/your_instagram_activity/poojitha_1343277104115430");
const prefix = "project-infinity/";
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const videoExtensions = new Set([".mp4"]);
const contentTypes = {
  ".json": "application/json; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".mp4": "video/mp4",
};

async function collectFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectFiles(absolute);
    const extension = path.extname(entry.name).toLowerCase();
    const isMessageExport = /^message_\d+\.json$/i.test(entry.name);
    return isMessageExport || imageExtensions.has(extension) || videoExtensions.has(extension) ? [absolute] : [];
  }));
  return nested.flat();
}

const readWriteToken = process.env.BLOB_READ_WRITE_TOKEN;
const blobStoreId = readWriteToken ? undefined : process.env.BLOB_STORE_ID ?? process.env.OIDC_STORE_ID;
const hasOidcCredentials = process.env.VERCEL_OIDC_TOKEN && blobStoreId;
if (!readWriteToken && !hasOidcCredentials) {
  throw new Error("Blob credentials are missing. Link this project, connect its Blob store, and pull the project environment into .env.local.");
}

const files = await collectFiles(root);
if (!files.length) throw new Error(`No Instagram JSON exports, photos, or videos were found under ${root}.`);

let uploadedBytes = 0;
let uploadedFiles = 0;
let nextIndex = 0;
const workerCount = Math.min(4, files.length);
await Promise.all(Array.from({ length: workerCount }, async () => {
  while (nextIndex < files.length) {
    const index = nextIndex++;
    const file = files[index];
    const relative = path.relative(root, file).split(path.sep).join("/");
    const extension = path.extname(file).toLowerCase();
    const details = await stat(file);
    const body = await readFile(file);
    await put(`${prefix}${relative}`, body, {
      access: "private",
      token: readWriteToken,
      storeId: blobStoreId,
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: contentTypes[extension] ?? "application/octet-stream",
    });
    uploadedBytes += details.size;
    uploadedFiles += 1;
    if (uploadedFiles % 10 === 0 || uploadedFiles === files.length) {
      process.stdout.write(`Uploaded ${uploadedFiles}/${files.length} private archive files.\n`);
    }
  }
}));

process.stdout.write(`Uploaded ${files.length} private archive files (${(uploadedBytes / 1048576).toFixed(1)} MiB).\n`);
