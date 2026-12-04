export type ByteRange = { start: number; end: number };

/**
 * Parses an HTTP `Range` header for a resource of `size` bytes (RFC 9110).
 * Returns the inclusive byte range, `"unsatisfiable"` for a range outside the
 * resource, or `null` when the whole resource should be sent: no header, a
 * malformed header or several ranges (browsers request single ranges for media).
 */
export function parseByteRange(
  header: string | null,
  size: number,
): ByteRange | "unsatisfiable" | null {
  const match = header?.trim().match(/^bytes=(\d*)-(\d*)$/);
  if (!match) return null;
  const [, startText = "", endText = ""] = match;
  if (!startText && !endText) return null;

  if (!startText) {
    const suffixLength = Number(endText);
    if (suffixLength === 0 || size === 0) return "unsatisfiable";
    return { start: Math.max(0, size - suffixLength), end: size - 1 };
  }

  const start = Number(startText);
  const end = endText ? Math.min(Number(endText), size - 1) : size - 1;
  if (start >= size || start > end) return "unsatisfiable";
  return { start, end };
}
