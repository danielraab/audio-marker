import { getPasskeyAddableUntil } from "./passkey/config";
import { isSignInAllowed } from "./signInAllowlist";

export interface SessionUser {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  isAdmin: boolean;
  isDisabled: boolean;
}

export interface Session {
  expires: string;
  /** ISO date until which a passkey can be added, `null` without a fresh sign-in. */
  passkeyAddableUntil: string | null;
  user: SessionUser;
}

interface BetterAuthSession {
  session: { expiresAt: Date; freshAuthAt?: Date | null };
  user: Omit<SessionUser, "image"> & { image?: string | null };
}

/**
 * Reduces a Better Auth session to the fields the app uses. Disabled users and
 * users no longer on the sign-in allowlist get no session.
 */
export function toSession({
  session,
  user,
}: BetterAuthSession): Session | null {
  if (user.isDisabled || !isSignInAllowed(user.email)) return null;
  return {
    expires: session.expiresAt.toISOString(),
    passkeyAddableUntil:
      getPasskeyAddableUntil(session.freshAuthAt ?? null)?.toISOString() ??
      null,
    user: {
      id: user.id,
      name: user.name || null,
      email: user.email,
      image: user.image ?? null,
      isAdmin: user.isAdmin,
      isDisabled: user.isDisabled,
    },
  };
}
