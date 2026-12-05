import { describe, expect, it } from "vitest";
import { getPasskeyErrorKey, getSignInErrorKey } from "./signInError";

describe("getSignInErrorKey", () => {
  it("maps blocked sign-ins to access denied", () => {
    expect(getSignInErrorKey("failed_to_create_session")).toBe("accessDenied");
    expect(getSignInErrorKey("unable_to_create_session")).toBe("accessDenied");
    expect(getSignInErrorKey("new_user_signup_disabled")).toBe("accessDenied");
    expect(getSignInErrorKey("unable_to_create_user")).toBe("accessDenied");
  });

  it("maps invalid or expired magic links to verification", () => {
    expect(getSignInErrorKey("INVALID_TOKEN")).toBe("verification");
    expect(getSignInErrorKey("EXPIRED_TOKEN")).toBe("verification");
  });

  it("maps account linking errors", () => {
    expect(getSignInErrorKey("unable_to_link_account")).toBe(
      "accountNotLinked",
    );
  });

  it("falls back to a generic message for unknown codes", () => {
    expect(getSignInErrorKey("state_not_found")).toBe("default");
    expect(getSignInErrorKey("constructor")).toBe("default");
  });
});

describe("getPasskeyErrorKey", () => {
  it("treats an aborted browser dialog as cancelled", () => {
    expect(getPasskeyErrorKey("AUTH_CANCELLED")).toBe("passkeyCancelled");
    expect(getPasskeyErrorKey("ERROR_CEREMONY_ABORTED")).toBe(
      "passkeyCancelled",
    );
  });

  it("maps a blocked session to access denied", () => {
    expect(getPasskeyErrorKey("UNABLE_TO_CREATE_SESSION")).toBe("accessDenied");
  });

  it("falls back to the generic passkey error", () => {
    expect(getPasskeyErrorKey("PASSKEY_NOT_FOUND")).toBe("passkey");
    expect(getPasskeyErrorKey(undefined)).toBe("passkey");
  });
});
