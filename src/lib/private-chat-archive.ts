import "server-only";

import { createHash } from "node:crypto";
import { mkdir, readdir, readFile, realpath, stat, writeFile } from "node:fs/promises";
import path from "node:path";

export type PrivateChatMessage = {
  id: string;
  sender: string;
  isYou: boolean;
  timestamp: number;
  dateKey: string;
  text: string;
  reactions: PrivateChatReaction[];
  media: PrivateChatMedia[];
  hasUnavailableMedia: boolean;
};

export type PrivateChatMedia = {
  id: string;
  url: string;
  alt: string;
};

export type PrivateChatReaction = {
  emoji: string;
  actor: string;
  isYou: boolean;
};

export type ChatExportInput = { fileName: string; content: string };
export type ChatImportPreview = {
  files: number;
  validMessages: number;
  newMessages: number;
  duplicateMessages: number;
};

const exportRoot = path.join(
  process.cwd(),
  "Insta_feed",
  "json_format",
  "your_instagram_activity",
  "poojitha_1343277104115430",
);
const timezone = "Asia/Kolkata";
const selfName = "Kaartheek.raj";
const imageExtensions = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".avif"]);
const imageContentTypes: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
};
const latin1Utf8Sequence = /[\u00c2-\u00f4][\u0080-\u00bf]{1,3}/g;
const strictUtf8Decoder = new TextDecoder("utf-8", { fatal: true });

let cachedSignature = "";
let cachedMessages: PrivateChatMessage[] = [];

async function findArchiveFiles(directory: string): Promise<{ messages: string[]; media: string[] }> {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(directory, entry.name);
      if (entry.isDirectory()) return findArchiveFiles(fullPath);
      if (!entry.isFile()) return { messages: [], media: [] };
      if (/^message_\d+\.json$/i.test(entry.name)) return { messages: [fullPath], media: [] };
      if (imageExtensions.has(path.extname(entry.name).toLocaleLowerCase())) return { messages: [], media: [fullPath] };
      return { messages: [], media: [] };
    }),
  );
  return {
    messages: nested.flatMap((result) => result.messages),
    media: nested.flatMap((result) => result.media),
  };
}

function localDateKey(timestamp: number) {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(timestamp);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.year}-${values.month}-${values.day}`;
}

function messageId(thread: string, timestamp: number, sender: string, text: string) {
  return createHash("sha256")
    .update(`${thread}\u0000${timestamp}\u0000${sender}\u0000${text}`)
    .digest("hex");
}

function importFilePath(content: string) {
  const hash = createHash("sha256").update(content).digest("hex");
  const numericHash = BigInt(`0x${hash}`).toString(10);
  return {
    absolute: path.join(exportRoot, "weekly_imports", `message_${numericHash}.json`),
    relative: path.join("weekly_imports", `message_${numericHash}.json`),
  };
}

function repairExportText(value: string) {
  return value.replace(latin1Utf8Sequence, (sequence) => {
    const bytes = Uint8Array.from(sequence, (character) => character.charCodeAt(0));
    try {
      return strictUtf8Decoder.decode(bytes);
    } catch {
      return sequence;
    }
  });
}

function readReactions(value: unknown): PrivateChatReaction[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const reaction = item as { reaction?: unknown; actor?: unknown };
    if (typeof reaction.reaction !== "string" || !reaction.reaction.trim()) return [];
    const actor = typeof reaction.actor === "string" && reaction.actor.trim() ? reaction.actor.trim() : "Someone";
    return [{
      emoji: repairExportText(reaction.reaction),
      actor,
      isYou: actor.toLocaleLowerCase() === selfName.toLocaleLowerCase(),
    }];
  });
}

function mediaIndex(files: string[]) {
  const index = new Map<string, string[]>();
  for (const file of files) {
    const name = path.basename(file).toLocaleLowerCase();
    index.set(name, [...(index.get(name) ?? []), file]);
  }
  return index;
}

function readPhotos(value: unknown, index: Map<string, string[]>, preferredFolder: string) {
  if (!Array.isArray(value)) return { media: [] as PrivateChatMedia[], unavailable: 0 };
  const found = new Map<string, PrivateChatMedia>();
  let unavailable = 0;

  for (const item of value) {
    const uri = typeof item === "string"
      ? item
      : item && typeof item === "object" && "uri" in item && typeof item.uri === "string"
        ? item.uri
        : "";
    if (!uri) continue;

    let decodedUri = uri.replaceAll("\\", "/");
    try { decodedUri = decodeURIComponent(decodedUri); } catch { /* Keep the original path if it is not URI encoded. */ }
    const basename = path.posix.basename(decodedUri).toLocaleLowerCase();
    const candidates = index.get(basename) ?? [];
    const file = candidates.find((candidate) =>
      path.basename(path.dirname(candidate)).toLocaleLowerCase() === preferredFolder,
    ) ?? (candidates.length === 1 ? candidates[0] : undefined);
    if (!file) {
      unavailable += 1;
      continue;
    }

    const relativePath = path.relative(exportRoot, file).split(path.sep).join("/");
    const url = `/api/private/chats/media?path=${encodeURIComponent(relativePath)}`;
    found.set(relativePath, { id: relativePath, url, alt: "A shared photo from this conversation" });
  }

  return { media: [...found.values()], unavailable };
}

function parseMessageExport(
  parsed: unknown,
  fallbackThread: string,
  images: Map<string, string[]> = new Map(),
): PrivateChatMessage[] {
  if (!parsed || typeof parsed !== "object" || !("messages" in parsed)) {
    throw new Error("Choose an Instagram message JSON file that contains a messages list.");
  }
  const metadata = parsed as { thread_path?: unknown; messages?: unknown };
  if (!Array.isArray(metadata.messages)) {
    throw new Error("Choose an Instagram message JSON file that contains a messages list.");
  }
  const thread = typeof metadata.thread_path === "string" && metadata.thread_path.trim()
    ? metadata.thread_path
    : fallbackThread;
  const messageNumber = /^message_(\d+)\.json$/i.exec(path.basename(fallbackThread))?.[1];
  const preferredPhotoFolder = messageNumber
    ? Number(messageNumber) === 1 ? "photos" : `photos${messageNumber}`
    : "";
  const unique = new Map<string, PrivateChatMessage>();

  for (const record of metadata.messages) {
    if (!record || typeof record !== "object") continue;
    const candidate = record as {
      sender_name?: unknown;
      timestamp_ms?: unknown;
      content?: unknown;
      reactions?: unknown;
      photos?: unknown;
      gifs?: unknown;
    };
    const timestamp = Number(candidate.timestamp_ms);
    const sender = typeof candidate.sender_name === "string" ? candidate.sender_name.trim() : "";
    if (!Number.isSafeInteger(timestamp) || timestamp <= 0 || !sender) continue;

    const text = typeof candidate.content === "string" && candidate.content.trim()
      ? repairExportText(candidate.content)
      : "Attachment or content not included in this export.";
    const id = messageId(thread, timestamp, sender, text);
    const reactions = readReactions(candidate.reactions);
    const photoResult = readPhotos(candidate.photos, images, preferredPhotoFolder);
    const gifResult = readPhotos(candidate.gifs, images, preferredPhotoFolder);
    const media = [...photoResult.media, ...gifResult.media].filter((item, itemIndex, all) =>
      all.findIndex((candidateMedia) => candidateMedia.id === item.id) === itemIndex,
    );
    const hasUnavailableMedia = photoResult.unavailable + gifResult.unavailable > 0;
    const existing = unique.get(id);
    if (existing) {
      const knownReactions = new Set(existing.reactions.map((reaction) => `${reaction.actor}\u0000${reaction.emoji}`));
      existing.reactions.push(...reactions.filter((reaction) => !knownReactions.has(`${reaction.actor}\u0000${reaction.emoji}`)));
      const knownMedia = new Set(existing.media.map((item) => item.id));
      existing.media.push(...media.filter((item) => !knownMedia.has(item.id)));
      existing.hasUnavailableMedia ||= hasUnavailableMedia;
    } else {
      unique.set(id, {
        id,
        sender,
        isYou: sender.toLocaleLowerCase() === selfName.toLocaleLowerCase(),
        timestamp,
        dateKey: localDateKey(timestamp),
        text,
        reactions,
        media,
        hasUnavailableMedia,
      });
    }
  }

  return [...unique.values()].sort((left, right) => left.timestamp - right.timestamp || left.id.localeCompare(right.id));
}

async function loadMessages(files: string[], imageFiles: string[]): Promise<PrivateChatMessage[]> {
  const images = mediaIndex(imageFiles);
  const unique = new Map<string, PrivateChatMessage>();
  for (const file of files) {
    const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
    let messages: PrivateChatMessage[];
    try {
      messages = parseMessageExport(parsed, path.relative(exportRoot, file), images);
    } catch {
      continue;
    }
    for (const message of messages) {
      const existing = unique.get(message.id);
      if (existing) {
        const knownReactions = new Set(existing.reactions.map((reaction) => `${reaction.actor}\u0000${reaction.emoji}`));
        existing.reactions.push(...message.reactions.filter((reaction) => !knownReactions.has(`${reaction.actor}\u0000${reaction.emoji}`)));
        const knownMedia = new Set(existing.media.map((item) => item.id));
        existing.media.push(...message.media.filter((item) => !knownMedia.has(item.id)));
        existing.hasUnavailableMedia ||= message.hasUnavailableMedia;
      } else {
        unique.set(message.id, message);
      }
    }
  }
  return [...unique.values()].sort((left, right) => left.timestamp - right.timestamp || left.id.localeCompare(right.id));
}

async function getAllMessages() {
  const archiveFiles = await findArchiveFiles(exportRoot);
  const files = archiveFiles.messages.sort();
  const imageFiles = archiveFiles.media.sort();
  const signatures = await Promise.all(
    [...files, ...imageFiles].map(async (file) => {
      const details = await stat(file);
      return `${file}:${details.size}:${details.mtimeMs}`;
    }),
  );
  const signature = signatures.join("|");

  if (signature !== cachedSignature) {
    cachedMessages = await loadMessages(files, imageFiles);
    cachedSignature = signature;
  }

  return cachedMessages;
}

export async function searchPrivateChatMessages({
  offset,
  limit,
  query,
  month = "",
  newest = false,
  dateFrom = "",
  dateTo = "",
}: {
  offset: number;
  limit: number;
  query: string;
  month?: string;
  newest?: boolean;
  dateFrom?: string;
  dateTo?: string;
}) {
  const allMessages = await getAllMessages();
  const normalizedQuery = query.trim().toLocaleLowerCase();
  const filtered = normalizedQuery
    ? allMessages.filter((message) =>
        `${message.sender} ${message.text} ${message.dateKey} ${message.reactions.map((reaction) => reaction.emoji).join(" ")}`
          .toLocaleLowerCase()
          .includes(normalizedQuery),
      )
    : allMessages;
  const dateFiltered = filtered.filter((message) =>
    (!dateFrom || message.dateKey >= dateFrom) && (!dateTo || message.dateKey <= dateTo),
  );
  const monthFiltered = month ? dateFiltered.filter((message) => message.dateKey.startsWith(`${month}-`)) : dateFiltered;
  const pageOffset = newest ? Math.max(0, monthFiltered.length - limit) : offset;

  return {
    messages: monthFiltered.slice(pageOffset, pageOffset + limit),
    total: monthFiltered.length,
    nextOffset: Math.min(pageOffset + limit, monthFiltered.length),
    earliest: allMessages[0]?.dateKey ?? null,
    latest: allMessages.at(-1)?.dateKey ?? null,
    months: [...new Set(allMessages.map((message) => message.dateKey.slice(0, 7)))],
  };
}

async function prepareChatImports(inputs: ChatExportInput[]) {
  const parsedFiles = inputs.map((input) => {
    if (!input.fileName.toLocaleLowerCase().endsWith(".json")) {
      throw new Error("Only Instagram .json export files are supported.");
    }
    let parsed: unknown;
    try {
      parsed = JSON.parse(input.content);
    } catch {
      throw new Error(`“${input.fileName}” is not valid JSON.`);
    }
    const location = importFilePath(input.content);
    return {
      ...location,
      content: input.content,
      messages: parseMessageExport(parsed, location.relative),
    };
  });
  if (!parsedFiles.length) throw new Error("Choose at least one Instagram JSON export.");

  const existingMessages = await getAllMessages();
  const existingIds = new Set(existingMessages.map((message) => message.id));
  const incomingCounts = new Map<string, number>();
  for (const file of parsedFiles) {
    for (const message of file.messages) incomingCounts.set(message.id, (incomingCounts.get(message.id) ?? 0) + 1);
  }
  const incomingCount = [...incomingCounts.values()].reduce((total, count) => total + count, 0);
  const newMessages = [...incomingCounts.keys()].filter((id) => !existingIds.has(id)).length;

  return {
    files: parsedFiles,
    preview: {
      files: parsedFiles.length,
      validMessages: incomingCount,
      newMessages,
      duplicateMessages: incomingCount - newMessages,
    } satisfies ChatImportPreview,
  };
}

export async function previewPrivateChatImports(inputs: ChatExportInput[]) {
  return (await prepareChatImports(inputs)).preview;
}

export async function importPrivateChatExports(inputs: ChatExportInput[]) {
  const { files, preview } = await prepareChatImports(inputs);
  const importDirectory = path.join(exportRoot, "weekly_imports");
  await mkdir(importDirectory, { recursive: true });

  for (const file of files) {
    try {
      await writeFile(file.absolute, file.content, { encoding: "utf8", flag: "wx" });
    } catch (error) {
      if (!error || typeof error !== "object" || !("code" in error) || error.code !== "EEXIST") throw error;
    }
  }

  cachedSignature = "";
  const archive = await getAllMessages();
  return {
    ...preview,
    totalMessages: archive.length,
    earliest: archive[0]?.dateKey ?? null,
    latest: archive.at(-1)?.dateKey ?? null,
  };
}

export async function readPrivateChatImage(relativePath: string) {
  if (!relativePath || relativePath.length > 1024 || relativePath.includes("\0")) return null;
  const extension = path.extname(relativePath).toLocaleLowerCase();
  const contentType = imageContentTypes[extension];
  if (!contentType) return null;

  try {
    const root = await realpath(exportRoot);
    const requestedPath = path.resolve(root, relativePath.replaceAll("\\", "/"));
    const resolvedPath = await realpath(requestedPath);
    const relativeToRoot = path.relative(root, resolvedPath);
    if (
      !relativeToRoot ||
      relativeToRoot === ".." ||
      relativeToRoot.startsWith(`..${path.sep}`) ||
      path.isAbsolute(relativeToRoot)
    ) return null;

    const details = await stat(resolvedPath);
    if (!details.isFile() || details.size > 25 * 1024 * 1024) return null;
    return { bytes: new Uint8Array(await readFile(resolvedPath)), contentType };
  } catch {
    return null;
  }
}
