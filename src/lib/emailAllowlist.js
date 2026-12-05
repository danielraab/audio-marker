/**
 * Email allowlist used by env validation (`src/env.js`) and the sign-in
 * checks. Plain JS because `next.config.js` loads `src/env.js` directly.
 */

export const ALLOW_ALL = "*";

const ENTRY_PATTERN = /^[a-z0-9.!#$%&'+/=?^_`{|}~*-]+@[a-z0-9.*-]+$/;

/**
 * Splits a comma-separated allowlist into trimmed, lower-cased entries.
 * An entry is `*` or `local@domain`, where `*` is a wildcard.
 *
 * @param {string} value
 * @returns {string[]}
 * @throws {Error} when the list or one of its entries is empty or invalid
 */
export function parseEmailAllowlist(value) {
  if (value.trim() === "") {
    throw new Error("The email allowlist must not be empty");
  }
  return value.split(",").map((rawEntry) => {
    const entry = rawEntry.trim().toLowerCase();
    if (entry === "") {
      throw new Error("The email allowlist contains an empty entry");
    }
    if (entry !== ALLOW_ALL && !ENTRY_PATTERN.test(entry)) {
      throw new Error(`Invalid email allowlist entry: "${entry}"`);
    }
    return entry;
  });
}

/**
 * @param {string} entry
 * @returns {RegExp}
 */
function toRegExp(entry) {
  const pattern = entry
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${pattern}$`, "i");
}

/**
 * Compiles parsed allowlist entries into a matcher for whole email addresses.
 *
 * @param {string[]} entries
 * @returns {(email: string) => boolean}
 */
export function createEmailMatcher(entries) {
  if (entries.includes(ALLOW_ALL)) return () => true;
  const patterns = entries.map(toRegExp);
  return (email) => patterns.some((pattern) => pattern.test(email.trim()));
}
