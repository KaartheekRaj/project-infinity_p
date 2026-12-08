import "server-only";

import { get, put } from "@vercel/blob";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export type ProposalChoice = "yes" | "time";

export type ProposalResponse = {
  choice: ProposalChoice;
  respondedAt: string;
};

const blobPath = "project-infinity/private/proposal-response.json";
const localPath = path.join(process.cwd(), ".private-data", "proposal-response.json");

function usesBlobStorage() {
  return process.env.PRIVATE_ARCHIVE_STORAGE === "blob"
    || process.env.VERCEL === "1"
    || Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function parseResponse(value: string): ProposalResponse | null {
  const parsed: unknown = JSON.parse(value);
  if (!parsed || typeof parsed !== "object") return null;
  const record = parsed as { choice?: unknown; respondedAt?: unknown };
  if ((record.choice !== "yes" && record.choice !== "time") || typeof record.respondedAt !== "string") return null;
  return { choice: record.choice, respondedAt: record.respondedAt };
}

export async function saveProposalResponse(choice: ProposalChoice) {
  const response: ProposalResponse = { choice, respondedAt: new Date().toISOString() };
  const content = JSON.stringify(response);

  if (usesBlobStorage()) {
    await put(blobPath, content, {
      access: "private",
      addRandomSuffix: false,
      allowOverwrite: true,
      contentType: "application/json; charset=utf-8",
    });
    return response;
  }

  await mkdir(path.dirname(localPath), { recursive: true });
  await writeFile(localPath, content, "utf8");
  return response;
}

export async function readProposalResponse(): Promise<ProposalResponse | null> {
  if (usesBlobStorage()) {
    const blob = await get(blobPath, { access: "private", useCache: false });
    if (!blob) return null;
    if (blob.statusCode !== 200) throw new Error("The saved response could not be read.");
    return parseResponse(await new Response(blob.stream).text());
  }

  try {
    return parseResponse(await readFile(localPath, "utf8"));
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === "ENOENT") return null;
    throw error;
  }
}
