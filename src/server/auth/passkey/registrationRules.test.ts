import { describe, expect, it, vi } from "vitest";

vi.mock("~/env", () => ({
  env: { AUTH_PASSKEY_DISABLED: false, AUTH_URL: "https://audio.example.com" },
}));

const { getPasskeyRegistrationError } = await import("./registrationRules");

const now = new Date("2026-12-03T12:00:00Z");
const fresh = new Date("2026-12-03T11:58:00Z");

describe("getPasskeyRegistrationError", () => {
  it("allows registration within 5 minutes after a fresh sign-in", () => {
    expect(
      getPasskeyRegistrationError({
        freshAuthAt: fresh,
        passkeyCount: 0,
        name: "Laptop",
        now,
      }),
    ).toBeNull();
  });

  it("requires a fresh sign-in", () => {
    expect(
      getPasskeyRegistrationError({
        freshAuthAt: null,
        passkeyCount: 0,
        name: undefined,
        now,
      }),
    ).toMatch(/within 5 minutes/);
  });

  it("rejects registration after the window expired", () => {
    expect(
      getPasskeyRegistrationError({
        freshAuthAt: new Date("2026-12-03T11:54:59Z"),
        passkeyCount: 0,
        name: undefined,
        now,
      }),
    ).toMatch(/within 5 minutes/);
  });

  it("enforces the passkey limit", () => {
    expect(
      getPasskeyRegistrationError({
        freshAuthAt: fresh,
        passkeyCount: 10,
        name: undefined,
        now,
      }),
    ).toMatch(/maximum of 10/);
  });

  it("rejects labels longer than 50 characters", () => {
    expect(
      getPasskeyRegistrationError({
        freshAuthAt: fresh,
        passkeyCount: 0,
        name: "x".repeat(51),
        now,
      }),
    ).toMatch(/at most 50/);
  });
});
