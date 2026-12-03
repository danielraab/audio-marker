/**
 * Creates signed-in browser sessions without going through a sign-in flow.
 * Supports both auth stacks the app has used, so the suite also runs against
 * older releases: Auth.js database sessions (up to v0.10.x) and Better Auth.
 */
import { createHmac, randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { Prisma, type PrismaClient } from "@prisma/client";

const SESSION_DAYS = 7;

type SessionCookie = { name: string; value: string };

/** The generated client types only know the schema of the checked-out version. */
type UntypedSessionDelegate = {
  create(args: { data: Record<string, unknown> }): Promise<unknown>;
};

function usesBetterAuth() {
  const session = Prisma.dmmf.datamodel.models.find(
    (model) => model.name === "Session",
  );
  return !!session?.fields.some((field) => field.name === "token");
}

/** Better Auth signs the cookie value: `token.base64(HMAC-SHA256(token))`. */
function signBetterAuthToken(token: string, secret: string) {
  const signature = createHmac("sha256", secret).update(token).digest("base64");
  return encodeURIComponent(`${token}.${signature}`);
}

async function createSessionCookie(
  prisma: PrismaClient,
  userId: string,
  secret: string,
): Promise<SessionCookie> {
  const token = randomBytes(32).toString("hex");
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const sessions = prisma.session as unknown as UntypedSessionDelegate;

  if (usesBetterAuth()) {
    await sessions.create({
      data: { token, userId, expiresAt: expires, updatedAt: new Date() },
    });
    return {
      name: "better-auth.session_token",
      value: signBetterAuthToken(token, secret),
    };
  }
  await sessions.create({ data: { sessionToken: token, userId, expires } });
  return { name: "authjs.session-token", value: token };
}

/** Writes a Playwright storage state file holding a session for `userId`. */
export async function writeSessionStorageState(options: {
  prisma: PrismaClient;
  userId: string;
  secret: string;
  baseUrl: string;
  filePath: string;
}) {
  const cookie = await createSessionCookie(
    options.prisma,
    options.userId,
    options.secret,
  );
  const storageState = {
    cookies: [
      {
        ...cookie,
        domain: new URL(options.baseUrl).hostname,
        path: "/",
        expires: -1,
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
      },
    ],
    origins: [],
  };
  await mkdir(path.dirname(options.filePath), { recursive: true });
  await writeFile(options.filePath, JSON.stringify(storageState, null, 2));
}
