import { PASSKEY_LABEL_MAX_LENGTH } from "~/lib/passkey";
import {
  getPasskeyAddableUntil,
  isRegistrationWindowOpen,
  MAX_PASSKEYS_PER_USER,
} from "./config";

/**
 * Rules the Better Auth passkey plugin does not enforce itself. Returns the
 * reason why a passkey cannot be registered, or `null` if it can.
 */
export function getPasskeyRegistrationError(input: {
  freshAuthAt: Date | null;
  passkeyCount: number;
  name: string | undefined;
  now?: Date;
}): string | null {
  const addableUntil = getPasskeyAddableUntil(input.freshAuthAt);
  if (
    !isRegistrationWindowOpen(addableUntil?.toISOString() ?? null, input.now)
  ) {
    return "Passkeys can only be added within 5 minutes after signing in with email or Authentik";
  }
  if (input.passkeyCount >= MAX_PASSKEYS_PER_USER) {
    return `A maximum of ${MAX_PASSKEYS_PER_USER} passkeys is allowed`;
  }
  if (input.name && input.name.length > PASSKEY_LABEL_MAX_LENGTH) {
    return `Passkey labels can have at most ${PASSKEY_LABEL_MAX_LENGTH} characters`;
  }
  return null;
}
