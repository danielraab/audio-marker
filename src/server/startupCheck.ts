/**
 * Validates the env, including the sign-in allowlist, when the server starts.
 * Next.js only logs errors thrown in the instrumentation hook and keeps
 * serving every request with 500, so an invalid configuration exits instead.
 */
export async function exitOnInvalidConfig() {
  try {
    const { getEmailAllowlist } = await import("~/server/auth/signInAllowlist");
    getEmailAllowlist();
  } catch (error) {
    console.error(
      "❌ Invalid configuration, the app does not start:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}
