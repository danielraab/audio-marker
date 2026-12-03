import { describe, expect, it } from "vitest";
import { getSignInProviders } from "./signInProviders";

const none = {
  authentikId: undefined,
  authentikLabel: undefined,
  emailServerHost: undefined,
  passkeyEnabled: false,
};

describe("getSignInProviders", () => {
  it("returns no providers when nothing is configured", () => {
    expect(getSignInProviders(none)).toEqual({
      oauth: null,
      email: false,
      passkey: false,
    });
  });

  it("shows only the email form when only an email server is set", () => {
    expect(
      getSignInProviders({ ...none, emailServerHost: "smtp.example.com" }),
    ).toEqual({ oauth: null, email: true, passkey: false });
  });

  it("uses the Authentik label when set", () => {
    expect(
      getSignInProviders({
        ...none,
        authentikId: "client",
        authentikLabel: "Company SSO",
      }).oauth,
    ).toEqual({ id: "authentik", name: "Company SSO" });
  });

  it("falls back to 'Authentik' as label", () => {
    expect(
      getSignInProviders({ ...none, authentikId: "client", authentikLabel: "" })
        .oauth,
    ).toEqual({ id: "authentik", name: "Authentik" });
  });

  it("shows passkeys when enabled", () => {
    expect(getSignInProviders({ ...none, passkeyEnabled: true }).passkey).toBe(
      true,
    );
  });
});
