import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { parseByteRange } from "~/lib/httpRange";
import { db } from "~/server/db";
import { auth } from "~/server/auth";
import { env } from "~/env";

const AUDIO_HEADERS = {
  "Content-Type": "audio/mpeg",
  "Accept-Ranges": "bytes",
  "Cache-Control": "public, max-age=31536000, immutable",
};

/**
 * Streams the file, or the requested byte range of it. Range support is what
 * lets browsers seek; `Content-Range` carries the total size even where a
 * framework drops `Content-Length`.
 */
async function serveAudioFile(fullPath: string, rangeHeader: string | null) {
  let size: number;
  try {
    size = (await stat(fullPath)).size;
  } catch {
    return new NextResponse("Audio file not found on disk", { status: 404 });
  }

  const range = parseByteRange(rangeHeader, size);
  if (range === "unsatisfiable") {
    return new NextResponse(null, {
      status: 416,
      headers: { ...AUDIO_HEADERS, "Content-Range": `bytes */${size}` },
    });
  }

  const { start, end } = range ?? { start: 0, end: size - 1 };
  const body = Readable.toWeb(
    createReadStream(fullPath, { start, end }),
  ) as ReadableStream<Uint8Array>;
  return new NextResponse(body, {
    status: range ? 206 : 200,
    headers: {
      ...AUDIO_HEADERS,
      "Content-Length": String(end - start + 1),
      ...(range && { "Content-Range": `bytes ${start}-${end}/${size}` }),
    },
  });
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ audioId: string }> },
) {
  try {
    const { audioId } = await params;
    const session = await auth();

    // Get audio metadata from database
    const audio = await db.audio.findUnique({
      where: { id: audioId },
      select: {
        filePath: true,
        isPublic: true,
        createdById: true,
      },
    });

    if (!audio) {
      return new NextResponse("Audio not found", { status: 404 });
    }

    // Check access permissions
    const isCreator = session?.user?.id === audio.createdById;
    const hasAccess = audio.isPublic || isCreator;

    // If authentication is required for public content and user is not logged in
    if (env.REQUIRE_AUTH_FOR_PUBLIC_CONTENT && !session) {
      return new NextResponse("Authentication required", { status: 401 });
    }

    if (!hasAccess) {
      return new NextResponse("Forbidden", { status: 403 });
    }

    // filePath contains only the file name
    const fullPath = path.join(
      process.cwd(),
      "data",
      "uploads",
      audio.filePath,
    );
    return await serveAudioFile(fullPath, request.headers.get("range"));
  } catch (error) {
    console.error("Error serving audio file:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
