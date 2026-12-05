import { afterEach, describe, expect, it, vi } from "vitest";

async function runWithAllowlist(value: string) {
  vi.resetModules();
  vi.doMock("~/env", () => ({ env: { AUTH_EMAIL_ALLOWLIST: value } }));
  const { exitOnInvalidConfig } = await import("./startupCheck");
  await exitOnInvalidConfig();
}

describe("exitOnInvalidConfig", () => {
  afterEach(() => {
    vi.doUnmock("~/env");
    vi.restoreAllMocks();
  });

  it("does nothing when the configuration is valid", async () => {
    const exit = vi.spyOn(process, "exit").mockImplementation(() => {
      throw new Error("exit");
    });

    await runWithAllowlist("*@draab.at");

    expect(exit).not.toHaveBeenCalled();
  });

  it("writes an error and exits when the allowlist is invalid", async () => {
    const error = vi
      .spyOn(console, "error")
      .mockImplementation(() => undefined);
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);

    await runWithAllowlist("draab.at");

    expect(error).toHaveBeenCalledWith(
      expect.stringContaining("Invalid configuration"),
      'Invalid email allowlist entry: "draab.at"',
    );
    expect(exit).toHaveBeenCalledWith(1);
  });

  it("exits when the env validation fails", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const exit = vi
      .spyOn(process, "exit")
      .mockImplementation(() => undefined as never);
    vi.resetModules();
    vi.doMock("~/env", () => {
      throw new Error("Invalid environment variables");
    });
    const { exitOnInvalidConfig } = await import("./startupCheck");

    await exitOnInvalidConfig();

    expect(exit).toHaveBeenCalledWith(1);
  });
});
