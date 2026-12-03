export const AUTHENTIK_PROVIDER_ID = "authentik";

/** Sign-in endpoints whose sessions open the passkey registration window. */
const FRESH_SIGN_IN_PATHS = new Set(["/magic-link/verify", "/callback/:id"]);

export function isFreshSignInPath(path: string | undefined): boolean {
  return path !== undefined && FRESH_SIGN_IN_PATHS.has(path);
}

/**
 * Reads the `picture` claim from an ID token that Better Auth received
 * directly from Authentik's token endpoint, so the signature is not checked
 * again here.
 */
export function pictureFromIdToken(idToken: string): string | null {
  const payload = idToken.split(".")[1];
  if (!payload) return null;
  try {
    const claims: unknown = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    );
    const picture =
      typeof claims === "object" && claims !== null && "picture" in claims
        ? claims.picture
        : null;
    return typeof picture === "string" ? picture : null;
  } catch {
    return null;
  }
}
