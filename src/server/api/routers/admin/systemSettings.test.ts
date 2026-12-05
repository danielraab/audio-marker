import { describe, expect, it, vi } from "vitest";
import type { Session } from "~/server/auth";

vi.mock("~/env", () => ({
  env: {
    MAIL_REGISTRATION_ENABLED: false,
    AUTH_EMAIL_ALLOWLIST: " Daniel@Draab.at, *@draab.at",
  },
}));
vi.mock("~/server/auth", () => ({ auth: vi.fn() }));
vi.mock("~/server/db", () => ({ db: {} }));

function createSession(isAdmin: boolean): Session {
  return {
    expires: new Date(Date.now() + 86_400_000).toISOString(),
    passkeyAddableUntil: null,
    user: {
      id: "user-1",
      name: null,
      email: "daniel@draab.at",
      image: null,
      isAdmin,
      isDisabled: false,
    },
  };
}

async function createCaller(session: Session) {
  const { createCallerFactory } = await import("~/server/api/trpc");
  const { systemSettingsRouter } = await import("./systemSettings");
  return createCallerFactory(systemSettingsRouter)({
    db: {} as never,
    session,
    headers: new Headers(),
  });
}

describe("systemSettingsRouter.getEmailAuthSettings", () => {
  it("returns the registration status and the parsed allowlist", async () => {
    const caller = await createCaller(createSession(true));

    await expect(caller.getEmailAuthSettings()).resolves.toEqual({
      registrationEnabled: false,
      emailAllowlist: ["daniel@draab.at", "*@draab.at"],
    });
  });

  it("rejects users who are not admins", async () => {
    const caller = await createCaller(createSession(false));

    await expect(caller.getEmailAuthSettings()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });
});
