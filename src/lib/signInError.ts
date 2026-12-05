export type SignInErrorKey =
  | "accessDenied"
  | "verification"
  | "accountNotLinked"
  | "passkey"
  | "passkeyCancelled"
  | "default";

const SIGN_IN_ERROR_KEYS = new Map<string, SignInErrorKey>([
  // Disabled user, blocked registration or address not on the allowlist
  ["unable_to_create_user", "accessDenied"],
  ["failed_to_create_session", "accessDenied"],
  ["unable_to_create_session", "accessDenied"],
  ["new_user_signup_disabled", "accessDenied"],
  ["signup_disabled", "accessDenied"],
  ["INVALID_TOKEN", "verification"],
  ["EXPIRED_TOKEN", "verification"],
  ["ATTEMPTS_EXCEEDED", "verification"],
  ["unable_to_link_account", "accountNotLinked"],
  ["account_already_linked_to_different_user", "accountNotLinked"],
  ["email_does_not_match", "accountNotLinked"],
]);

/** Maps a Better Auth `error` query parameter to a translation key. */
export function getSignInErrorKey(error: string): SignInErrorKey {
  return SIGN_IN_ERROR_KEYS.get(error) ?? "default";
}

const PASSKEY_CANCELLED_CODES = new Set([
  "AUTH_CANCELLED",
  "ERROR_CEREMONY_ABORTED",
  "ERROR_PASSTHROUGH_SEE_CAUSE_PROPERTY",
]);

/** Maps a Better Auth passkey sign-in error code to a translation key. */
export function getPasskeyErrorKey(code: string | undefined): SignInErrorKey {
  if (code === "UNABLE_TO_CREATE_SESSION") return "accessDenied";
  if (code && PASSKEY_CANCELLED_CODES.has(code)) return "passkeyCancelled";
  return "passkey";
}
