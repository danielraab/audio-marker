import { describe, expect, it } from "vitest";
import { isFreshSignInPath, pictureFromIdToken } from "./hooks";

function idToken(claims: object) {
  const encode = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url");
  return `${encode({ alg: "RS256" })}.${encode(claims)}.signature`;
}

describe("isFreshSignInPath", () => {
  it("accepts magic link and OAuth callback sign-ins", () => {
    expect(isFreshSignInPath("/magic-link/verify")).toBe(true);
    expect(isFreshSignInPath("/callback/:id")).toBe(true);
  });

  it("rejects passkey sign-in and unknown paths", () => {
    expect(isFreshSignInPath("/passkey/verify-authentication")).toBe(false);
    expect(isFreshSignInPath(undefined)).toBe(false);
  });
});

describe("pictureFromIdToken", () => {
  it("returns the picture claim", () => {
    expect(
      pictureFromIdToken(idToken({ picture: "https://img.example.com/a.png" })),
    ).toBe("https://img.example.com/a.png");
  });

  it("returns null when the claim is missing or not a string", () => {
    expect(pictureFromIdToken(idToken({ sub: "1" }))).toBeNull();
    expect(pictureFromIdToken(idToken({ picture: 42 }))).toBeNull();
  });

  it("returns null for malformed tokens", () => {
    expect(pictureFromIdToken("not-a-token")).toBeNull();
    expect(pictureFromIdToken("a.!!!.c")).toBeNull();
  });
});
