import { describe, expect, it } from "vitest";
import { parseByteRange } from "./httpRange";

describe("parseByteRange", () => {
  const size = 5000;

  it("returns null without a header", () => {
    expect(parseByteRange(null, size)).toBeNull();
  });

  it.each([
    "items=0-10",
    "bytes=",
    "bytes=-",
    "bytes=abc-",
    "bytes=0-10,20-30",
  ])("returns null for unsupported header %s", (header) => {
    expect(parseByteRange(header, size)).toBeNull();
  });

  it("parses a closed range", () => {
    expect(parseByteRange("bytes=100-199", size)).toEqual({
      start: 100,
      end: 199,
    });
  });

  it("parses an open-ended range up to the last byte", () => {
    expect(parseByteRange("bytes=1000-", size)).toEqual({
      start: 1000,
      end: 4999,
    });
  });

  it("clamps an end beyond the resource", () => {
    expect(parseByteRange("bytes=4000-9999", size)).toEqual({
      start: 4000,
      end: 4999,
    });
  });

  it("parses a suffix range", () => {
    expect(parseByteRange("bytes=-500", size)).toEqual({
      start: 4500,
      end: 4999,
    });
  });

  it("limits a suffix longer than the resource to the whole resource", () => {
    expect(parseByteRange("bytes=-9999", size)).toEqual({
      start: 0,
      end: 4999,
    });
  });

  it.each(["bytes=5000-", "bytes=200-100", "bytes=-0"])(
    "returns unsatisfiable for %s",
    (header) => {
      expect(parseByteRange(header, size)).toBe("unsatisfiable");
    },
  );

  it("returns unsatisfiable for any range on an empty resource", () => {
    expect(parseByteRange("bytes=0-", 0)).toBe("unsatisfiable");
    expect(parseByteRange("bytes=-10", 0)).toBe("unsatisfiable");
  });
});
