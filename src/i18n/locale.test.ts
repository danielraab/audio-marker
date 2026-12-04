import { describe, expect, it } from "vitest";
import { FALLBACK_LOCALE, resolveLocale } from "./locale";

describe("resolveLocale", () => {
  it("falls back to English without cookie and default", () => {
    expect(resolveLocale(undefined, undefined)).toBe("en");
    expect(FALLBACK_LOCALE).toBe("en");
  });

  it("uses the configured default without a cookie", () => {
    expect(resolveLocale(undefined, "de")).toBe("de");
  });

  it("prefers a supported cookie over the default", () => {
    expect(resolveLocale("en", "de")).toBe("en");
  });

  it("ignores an unsupported cookie", () => {
    expect(resolveLocale("fr", "de")).toBe("de");
  });

  it("ignores an unsupported default", () => {
    expect(resolveLocale(undefined, "fr")).toBe("en");
  });
});
