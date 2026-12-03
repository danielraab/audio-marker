export interface SignInProviders {
  /** Generic OAuth provider shown as a button, `null` when Authentik is not configured. */
  oauth: { id: string; name: string } | null;
  email: boolean;
  passkey: boolean;
}

/** Derives the sign-in options shown on the sign-in page from the server configuration. */
export function getSignInProviders(config: {
  authentikId: string | undefined;
  authentikLabel: string | undefined;
  emailServerHost: string | undefined;
  passkeyEnabled: boolean;
}): SignInProviders {
  return {
    oauth: config.authentikId
      ? { id: "authentik", name: config.authentikLabel || "Authentik" }
      : null,
    email: Boolean(config.emailServerHost),
    passkey: config.passkeyEnabled,
  };
}
