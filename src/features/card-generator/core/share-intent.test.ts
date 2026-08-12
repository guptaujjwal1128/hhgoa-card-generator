import { describe, expect, it } from "vitest";
import { buildXIntentUrl } from "./share-intent";

describe("buildXIntentUrl", () => {
  it("builds a pre-filled X intent with the public URL and required hashtag", () => {
    const intent = new URL(
      buildXIntentUrl({
        caption: "Shipping from Goa.",
        shareUrl:
          "https://example.com/share/p-0123456789abcdef0123456789abcdef",
      }),
    );

    expect(intent.origin + intent.pathname).toBe("https://x.com/intent/tweet");
    expect(intent.searchParams.get("text")).toBe("Shipping from Goa.");
    expect(intent.searchParams.get("hashtags")).toBe("FrameInGoa");
    expect(intent.searchParams.get("url")).toContain("/share/p-");
  });

  it("preserves punctuation and query characters through URL encoding", () => {
    const intent = new URL(
      buildXIntentUrl({
        caption: "Building & shipping from Goa!",
        shareUrl: "https://example.com/share/bp-id?source=test",
      }),
    );

    expect(intent.searchParams.get("text")).toBe(
      "Building & shipping from Goa!",
    );
    expect(intent.searchParams.get("url")).toBe(
      "https://example.com/share/bp-id?source=test",
    );
  });
});
