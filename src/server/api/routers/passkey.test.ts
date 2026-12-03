import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Session } from "~/server/auth";

const env = vi.hoisted(() => ({
  AUTH_PASSKEY_DISABLED: false,
  AUTH_URL: "https://audio.example.com" as string | undefined,
}));
vi.mock("~/env", () => ({ env }));
vi.mock("~/server/auth", () => ({ auth: vi.fn() }));
vi.mock("~/server/db", () => ({ db: {} }));

function createDb() {
  return {
    passkey: {
      findMany: vi.fn(async () => []),
      updateMany: vi.fn(async () => ({ count: 1 })),
      deleteMany: vi.fn(async () => ({ count: 1 })),
    },
  };
}

type MockDb = ReturnType<typeof createDb>;

function createSession(overrides: Partial<Session> = {}): Session {
  return {
    expires: new Date(Date.now() + 86_400_000).toISOString(),
    passkeyAddableUntil: new Date(Date.now() + 60_000).toISOString(),
    user: {
      id: "user-1",
      name: null,
      email: "user@example.com",
      image: null,
      isAdmin: false,
      isDisabled: false,
    },
    ...overrides,
  };
}

async function createCaller(db: MockDb, session: Session) {
  const { appRouter } = await import("~/server/api/root");
  return appRouter.createCaller({
    db: db as never,
    session,
    headers: new Headers(),
  });
}

describe("passkey router", () => {
  let db: MockDb;

  beforeEach(() => {
    vi.resetModules();
    env.AUTH_PASSKEY_DISABLED = false;
    env.AUTH_URL = "https://audio.example.com";
    db = createDb();
  });

  it("rejects all procedures when passkeys are disabled", async () => {
    env.AUTH_PASSKEY_DISABLED = true;
    const caller = await createCaller(db, createSession());
    await expect(caller.passkey.list()).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
    await expect(caller.passkey.delete({ id: "x" })).rejects.toMatchObject({
      code: "FORBIDDEN",
    });
  });

  it("lists only own passkeys without credential secrets", async () => {
    db.passkey.findMany.mockResolvedValueOnce([
      {
        id: "pk-1",
        name: "Laptop",
        aaguid: "00000000-0000-0000-0000-000000000000",
        createdAt: new Date(),
        lastUsedAt: null,
      },
    ] as never);
    const caller = await createCaller(db, createSession());
    const result = await caller.passkey.list();

    expect(db.passkey.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: "user-1" } }),
    );
    expect(result.maxPasskeys).toBe(10);
    expect(result.passkeys[0]).toMatchObject({
      id: "pk-1",
      label: "Laptop",
      vendor: { name: null },
    });
    expect(result.passkeys[0]).not.toHaveProperty("publicKey");
  });

  describe("rename", () => {
    it("clears the label for an empty value", async () => {
      const caller = await createCaller(db, createSession());
      await caller.passkey.rename({ id: "pk-1", label: "   " });
      expect(db.passkey.updateMany).toHaveBeenCalledWith({
        where: { userId: "user-1", id: "pk-1" },
        data: { name: null },
      });
    });

    it("rejects labels longer than 50 characters", async () => {
      const caller = await createCaller(db, createSession());
      await expect(
        caller.passkey.rename({ id: "pk-1", label: "x".repeat(51) }),
      ).rejects.toMatchObject({ code: "BAD_REQUEST" });
    });

    it("rejects passkeys of other users", async () => {
      db.passkey.updateMany.mockResolvedValueOnce({ count: 0 });
      const caller = await createCaller(db, createSession());
      await expect(
        caller.passkey.rename({ id: "foreign", label: "x" }),
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
    });
  });

  describe("delete", () => {
    it("is allowed outside the registration window", async () => {
      const caller = await createCaller(
        db,
        createSession({ passkeyAddableUntil: null }),
      );
      await caller.passkey.delete({ id: "pk-1" });
      expect(db.passkey.deleteMany).toHaveBeenCalledWith({
        where: { userId: "user-1", id: "pk-1" },
      });
    });

    it("rejects passkeys of other users", async () => {
      db.passkey.deleteMany.mockResolvedValueOnce({ count: 0 });
      const caller = await createCaller(db, createSession());
      await expect(
        caller.passkey.delete({ id: "foreign" }),
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
    });
  });

  describe("admin revokeAllPasskeys", () => {
    it("rejects non-admins", async () => {
      const caller = await createCaller(db, createSession());
      await expect(
        caller.admin.userManagement.revokeAllPasskeys({ userId: "user-2" }),
      ).rejects.toMatchObject({ code: "FORBIDDEN" });
    });

    it("deletes all passkeys of the user, also when passkeys are disabled", async () => {
      env.AUTH_PASSKEY_DISABLED = true;
      const session = createSession();
      const caller = await createCaller(db, {
        ...session,
        user: { ...session.user, id: "admin", isAdmin: true },
      });
      await caller.admin.userManagement.revokeAllPasskeys({ userId: "user-2" });
      expect(db.passkey.deleteMany).toHaveBeenCalledWith({
        where: { userId: "user-2" },
      });
    });
  });
});
