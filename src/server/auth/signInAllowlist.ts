import { env } from "~/env";
import { createEmailMatcher, parseEmailAllowlist } from "~/lib/emailAllowlist";

export type BlockedSignInStep = "magic-link" | "user-create" | "session";

let allowlist: string[] | undefined;
let matchEmail: ((email: string) => boolean) | undefined;

/**
 * The parsed `AUTH_EMAIL_ALLOWLIST`. Parsed here as well as in env validation,
 * so an invalid value throws even when `SKIP_ENV_VALIDATION` is set.
 */
export function getEmailAllowlist(): string[] {
  allowlist ??= parseEmailAllowlist(env.AUTH_EMAIL_ALLOWLIST);
  return allowlist;
}

export function isSignInAllowed(email: string): boolean {
  matchEmail ??= createEmailMatcher(getEmailAllowlist());
  return matchEmail(email);
}

/** Checks the allowlist and logs a blocked sign-in without the email address. */
export function checkSignIn(email: string, step: BlockedSignInStep): boolean {
  if (isSignInAllowed(email)) return true;
  console.warn(
    `🚫 Sign-in blocked (${step}): email address not on AUTH_EMAIL_ALLOWLIST`,
  );
  return false;
}

/**
 * Sends magic links only to allowed addresses. Blocked requests resolve like
 * sent ones, so the visitor cannot tell whether the address is on the list.
 */
export function allowlistedMagicLink<T extends { email: string }>(
  send: (data: T) => Promise<void>,
) {
  return async (data: T) => {
    if (checkSignIn(data.email, "magic-link")) await send(data);
  };
}
