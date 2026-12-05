import { afterEach, describe, expect, it, vi } from "vitest";

async function loadWithAllowlist(value: string) {
  vi.resetModules();
  vi.doMock("~/env", () => ({ env: { AUTH_EMAIL_ALLOWLIST: value } }));
  return import("./signInAllowlist");
}

describe("signInAllowlist", () => {
  afterEach(() => {
    vi.doUnmock("~/env");
    vi.restoreAllMocks();
  });

  it("allows every address with the default", async () => {
    const { isSignInAllowed, getEmailAllowlist } = await loadWithAllowlist("*");

    expect(getEmailAllowlist()).toEqual(["*"]);
    expect(isSignInAllowed("anyone@example.org")).toBe(true);
  });

  it("allows only matching addresses with a restricted list", async () => {
    const { isSignInAllowed } = await loadWithAllowlist(
      "daniel@draab.at,*@example.com",
    );

    expect(isSignInAllowed("Daniel@draab.at")).toBe(true);
    expect(isSignInAllowed("ada@example.com")).toBe(true);
    expect(isSignInAllowed("ada@draab.at")).toBe(false);
  });

  it("throws on the first check when the value was not validated", async () => {
    const { isSignInAllowed } = await loadWithAllowlist("a@draab.at,,");

    expect(() => isSignInAllowed("a@draab.at")).toThrow("empty entry");
  });

  it("logs a blocked sign-in without the email address", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { checkSignIn } = await loadWithAllowlist("*@draab.at");

    expect(checkSignIn("ada@example.com", "session")).toBe(false);

    expect(warn).toHaveBeenCalledTimes(1);
    const message = String(warn.mock.calls[0]?.[0]);
    expect(message).toContain("session");
    expect(message).not.toContain("ada");
    expect(message).not.toContain("example.com");
  });

  it("does not log an allowed sign-in", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);
    const { checkSignIn } = await loadWithAllowlist("*@draab.at");

    expect(checkSignIn("ada@draab.at", "session")).toBe(true);
    expect(warn).not.toHaveBeenCalled();
  });

  describe("allowlistedMagicLink", () => {
    it("sends the magic link to an allowed address", async () => {
      const { allowlistedMagicLink } = await loadWithAllowlist("*@draab.at");
      const send = vi.fn().mockResolvedValue(undefined);
      const data = { email: "ada@draab.at", url: "https://x/verify" };

      await allowlistedMagicLink(send)(data);

      expect(send).toHaveBeenCalledWith(data);
    });

    it("resolves without sending to a blocked address", async () => {
      vi.spyOn(console, "warn").mockImplementation(() => undefined);
      const { allowlistedMagicLink } = await loadWithAllowlist("*@draab.at");
      const send = vi.fn().mockResolvedValue(undefined);

      await expect(
        allowlistedMagicLink(send)({ email: "ada@example.com", url: "u" }),
      ).resolves.toBeUndefined();
      expect(send).not.toHaveBeenCalled();
    });
  });
});
