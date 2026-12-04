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
