import { describe, expect, it, vi } from "vitest";

vi.mock("~/env", () => ({
  env: {
    AUTH_PASSKEY_DISABLED: false,
    AUTH_URL: "https://audio.example.com",
    AUTH_EMAIL_ALLOWLIST: "*@example.com",
  },
}));

const { toSession } = await import("./session");

const user = {
  id: "user-1",
  name: "Ada",
  email: "ada@example.com",
  image: null,
  isAdmin: true,
  isDisabled: false,
  // fields the app must not expose
  emailVerified: true,
  createdAt: new Date(),
};
const session = {
  expiresAt: new Date("2026-12-10T12:00:00Z"),
  freshAuthAt: new Date("2026-12-03T12:00:00Z"),
  token: "secret-token",
};

describe("toSession", () => {
  it("whitelists the session fields and derives the passkey window", () => {
    expect(toSession({ session, user })).toEqual({
      expires: "2026-12-10T12:00:00.000Z",
      passkeyAddableUntil: "2026-12-03T12:05:00.000Z",
      user: {
        id: "user-1",
        name: "Ada",
        email: "ada@example.com",
        image: null,
        isAdmin: true,
        isDisabled: false,
      },
    });
  });

  it("has no passkey window without a fresh sign-in", () => {
    expect(
      toSession({ session: { ...session, freshAuthAt: null }, user })
        ?.passkeyAddableUntil,
    ).toBeNull();
  });

  it("returns no session for disabled users", () => {
    expect(
      toSession({ session, user: { ...user, isDisabled: true } }),
    ).toBeNull();
  });

  it("returns no session for users not on the sign-in allowlist", () => {
    expect(
      toSession({ session, user: { ...user, email: "ada@example.org" } }),
    ).toBeNull();
  });

  it("treats an empty name as no name", () => {
    expect(toSession({ session, user: { ...user, name: "" } })?.user.name).toBe(
      null,
    );
  });
});
