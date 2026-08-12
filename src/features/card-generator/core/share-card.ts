import { SHARE_CARD_PREFIXES } from "@/utils/constants";
import type { CardFormat, PublishedCardVariant } from "@/utils/types";

export const getPublishedCardVariant = (
  format: CardFormat,
  width: number,
  height: number,
): PublishedCardVariant => {
  if (format === "basic") {
    return "basic";
  }

  return width >= height ? "builder-landscape" : "builder-portrait";
};

export const getShareIdPrefix = (variant: PublishedCardVariant) =>
  SHARE_CARD_PREFIXES[variant];

export const getSharedCardDimensions = (id: string) => {
  if (id.startsWith("p-")) {
    return { width: 1200, height: 1200 };
  }
  if (id.startsWith("bl-")) {
    return { width: 1280, height: 720 };
  }
  if (id.startsWith("bp-")) {
    return { width: 720, height: 1280 };
  }

  // Legacy b-* links did not encode orientation.
  return undefined;
};

export const isJpeg = (bytes: Uint8Array) =>
  bytes.length >= 3 &&
  bytes[0] === 0xff &&
  bytes[1] === 0xd8 &&
  bytes[2] === 0xff;
