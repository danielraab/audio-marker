import { describe, expect, it } from "vitest";
import { createEmailMatcher, parseEmailAllowlist } from "./emailAllowlist";

describe("parseEmailAllowlist", () => {
  it("accepts the wildcard alone", () => {
    expect(parseEmailAllowlist("*")).toEqual(["*"]);
  });

  it("trims and lower-cases the entries", () => {
    expect(
      parseEmailAllowlist(" Daniel@Draab.at , *@draab.at,tester*@draab.at"),
    ).toEqual(["daniel@draab.at", "*@draab.at", "tester*@draab.at"]);
  });

  it.each(["", "   "])("rejects the empty value %j", (value) => {
    expect(() => parseEmailAllowlist(value)).toThrow("must not be empty");
  });

  it.each(["a@draab.at,,*@draab.at", "a@draab.at,", " , a@draab.at"])(
    "rejects the empty entry in %j",
    (value) => {
      expect(() => parseEmailAllowlist(value)).toThrow("empty entry");
    },
  );

  it.each([
    "draab.at",
    "a@b@draab.at",
    "@draab.at",
    "a@",
    "a b@draab.at",
    "a@draab_at",
    "a@draab.at;b@draab.at",
  ])("rejects the invalid entry %j", (value) => {
    expect(() => parseEmailAllowlist(value)).toThrow(
      "Invalid email allowlist entry",
    );
  });
});

describe("createEmailMatcher", () => {
  const isAllowed = createEmailMatcher(
    parseEmailAllowlist("daniel@draab.at,*@draab.at,tester*@example.com"),
  );

  it.each([
    "daniel@draab.at",
    "Anna@Draab.at",
    "tester@example.com",
    "tester1@example.com",
  ])("allows %s", (email) => {
    expect(isAllowed(email)).toBe(true);
  });

  it.each([
    "anna@evildraab.at",
    "anna@draab.at.evil.com",
    "anna@example.com",
    "xtester@example.com",
  ])("blocks %s", (email) => {
    expect(isAllowed(email)).toBe(false);
  });

  it("allows every address for the wildcard", () => {
    expect(createEmailMatcher(["*"])("anyone@anywhere.org")).toBe(true);
  });

  it("takes regex metacharacters literally", () => {
    const isAllowedExact = createEmailMatcher(["a.b+c@draab.at"]);

    expect(isAllowedExact("a.b+c@draab.at")).toBe(true);
    expect(isAllowedExact("axb+c@draab.at")).toBe(false);
    expect(isAllowedExact("a.bbc@draab.at")).toBe(false);
  });
});
