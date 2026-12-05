// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const FLAGS = [
  "AUTH_PASSKEY_DISABLED",
  "MAIL_REGISTRATION_ENABLED",
  "REQUIRE_AUTH_FOR_PUBLIC_CONTENT",
] as const;

async function loadEnv(flags: Partial<Record<(typeof FLAGS)[number], string>>) {
  for (const flag of FLAGS) vi.stubEnv(flag, flags[flag] ?? "");
  vi.resetModules();
  const { env } = await import("./env");
  return env;
}

describe("env boolean flags", () => {
  beforeEach(() => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("DATABASE_URL", "file:./test.db");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the defaults when the flags are not set", async () => {
    const env = await loadEnv({});

    expect(env.AUTH_PASSKEY_DISABLED).toBe(false);
    expect(env.MAIL_REGISTRATION_ENABLED).toBe(true);
    expect(env.REQUIRE_AUTH_FOR_PUBLIC_CONTENT).toBe(false);
  });

  it("parses the set flags", async () => {
    const env = await loadEnv({
      AUTH_PASSKEY_DISABLED: "true",
      MAIL_REGISTRATION_ENABLED: "false",
      REQUIRE_AUTH_FOR_PUBLIC_CONTENT: "true",
    });

    expect(env.AUTH_PASSKEY_DISABLED).toBe(true);
    expect(env.MAIL_REGISTRATION_ENABLED).toBe(false);
    expect(env.REQUIRE_AUTH_FOR_PUBLIC_CONTENT).toBe(true);
  });

  it("treats values other than the switch value as the default state", async () => {
    const env = await loadEnv({
      AUTH_PASSKEY_DISABLED: "yes",
      MAIL_REGISTRATION_ENABLED: "no",
      REQUIRE_AUTH_FOR_PUBLIC_CONTENT: "1",
    });

    expect(env.AUTH_PASSKEY_DISABLED).toBe(false);
    expect(env.MAIL_REGISTRATION_ENABLED).toBe(true);
    expect(env.REQUIRE_AUTH_FOR_PUBLIC_CONTENT).toBe(false);
  });
});

describe("env AUTH_EMAIL_ALLOWLIST", () => {
  beforeEach(() => {
    vi.stubEnv("SKIP_ENV_VALIDATION", "");
    vi.stubEnv("DATABASE_URL", "file:./test.db");
    vi.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  async function loadEnvWithAllowlist(value: string | undefined) {
    vi.stubEnv("AUTH_EMAIL_ALLOWLIST", value);
    vi.resetModules();
    const { env } = await import("./env");
    return env;
  }

  it("allows every address when not set", async () => {
    const env = await loadEnvWithAllowlist(undefined);

    expect(env.AUTH_EMAIL_ALLOWLIST).toBe("*");
  });

  it("keeps a valid list", async () => {
    const env = await loadEnvWithAllowlist("daniel@draab.at, *@draab.at");

    expect(env.AUTH_EMAIL_ALLOWLIST).toBe("daniel@draab.at, *@draab.at");
  });

  it.each(["", "  ", "a@draab.at,,b@draab.at", "draab.at"])(
    "does not start with %j",
    async (value) => {
      await expect(loadEnvWithAllowlist(value)).rejects.toThrow(
        "Invalid environment variables",
      );
      expect(console.error).toHaveBeenCalledWith(
        expect.anything(),
        expect.arrayContaining([
          expect.objectContaining({ path: ["AUTH_EMAIL_ALLOWLIST"] }),
        ]),
      );
    },
  );
});
