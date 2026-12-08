import { NextResponse } from "next/server";
import {
  importPrivateChatExports,
  previewPrivateChatImports,
  type ChatExportInput,
} from "@/lib/private-chat-archive";
import { hasInstaChatSession } from "@/lib/instachat-session";

export const runtime = "nodejs";

const maxFiles = 40;
const maxFileBytes = 15 * 1024 * 1024;
const maxTotalBytes = 30 * 1024 * 1024;

function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
}

export async function POST(request: Request) {
  if (!(await hasInstaChatSession())) return jsonError("Unlock InstaChat to update this private archive.", 401);

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > maxTotalBytes + 128 * 1024) {
    return jsonError("The selected exports are too large. Choose files under 30 MB total.", 413);
  }

  try {
    const formData = await request.formData();
    const action = formData.get("action");
    if (action !== "preview" && action !== "import") return jsonError("Choose preview or import.", 400);

    const fileEntries = formData.getAll("files").filter((entry): entry is File => entry instanceof File);
    if (!fileEntries.length) return jsonError("Choose at least one Instagram JSON export.", 400);
    if (fileEntries.length > maxFiles) return jsonError(`Choose no more than ${maxFiles} files at once.`, 413);
    if (fileEntries.some((file) => file.size > maxFileBytes)) {
      return jsonError("Each JSON export must be 15 MB or smaller.", 413);
    }
    if (fileEntries.reduce((sum, file) => sum + file.size, 0) > maxTotalBytes) {
      return jsonError("The selected exports are too large. Choose files under 30 MB total.", 413);
    }

    const inputs: ChatExportInput[] = await Promise.all(fileEntries.map(async (file) => ({
      fileName: file.name,
      content: await file.text(),
    })));
    const result = action === "preview"
      ? await previewPrivateChatImports(inputs)
      : await importPrivateChatExports(inputs);

    return NextResponse.json(result, { headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "The selected export could not be processed.";
    const status = error instanceof SyntaxError || /valid JSON|message JSON|\.json (?:export )?files|at least one/i.test(message) ? 400 : 503;
    return jsonError(message, status);
  }
}
