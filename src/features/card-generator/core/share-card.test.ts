import { describe, expect, it } from "vitest";
import {
  getPublishedCardVariant,
  getShareIdPrefix,
  getSharedCardDimensions,
  isJpeg,
} from "./share-card";

describe("published card variants", () => {
  it.each([
    ["basic", 1200, 1200, "basic", "p"],
    ["builder", 1280, 720, "builder-landscape", "bl"],
    ["builder", 720, 1280, "builder-portrait", "bp"],
  ] as const)(
    "maps %s at %sx%s to %s",
    (format, width, height, variant, prefix) => {
      expect(getPublishedCardVariant(format, width, height)).toBe(variant);
      expect(getShareIdPrefix(variant)).toBe(prefix);
    },
  );
});

describe("shared card dimensions", () => {
  it.each([
    ["p-0123456789abcdef0123456789abcdef", 1200, 1200],
    ["bl-0123456789abcdef0123456789abcdef", 1280, 720],
    ["bp-0123456789abcdef0123456789abcdef", 720, 1280],
  ] as const)("returns exact dimensions for %s", (id, width, height) => {
    expect(getSharedCardDimensions(id)).toEqual({ width, height });
  });

  it("does not claim dimensions for a legacy orientation-ambiguous ID", () => {
    expect(
      getSharedCardDimensions("b-0123456789abcdef0123456789abcdef"),
    ).toBeUndefined();
  });
});

describe("isJpeg", () => {
  it("accepts JPEG signatures", () => {
    expect(isJpeg(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))).toBe(true);
  });

  it.each([
    new Uint8Array(),
    new Uint8Array([0xff, 0xd8]),
    new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
  ])("rejects non-JPEG bytes", (bytes) => {
    expect(isJpeg(bytes)).toBe(false);
  });
});
