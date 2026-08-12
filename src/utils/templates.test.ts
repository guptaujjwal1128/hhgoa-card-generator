import { describe, expect, it } from "vitest";
import { BASIC_TEMPLATES, BUILDER_TEMPLATES } from "@/utils/templates";

describe("PFP templates", () => {
  it.each(["green", "pink", "yellow"] as const)(
    "uses the %s artwork",
    (theme) => {
      expect(BASIC_TEMPLATES[theme]).toMatchObject({
        width: 1200,
        height: 1200,
        theme,
      });
      const frameAsset = BASIC_TEMPLATES[theme].frameAsset;
      const assetSource =
        typeof frameAsset === "string" ? frameAsset : frameAsset.src;
      expect(assetSource).toContain(`pfp_${theme}`);
    },
  );
});

describe("builder templates", () => {
  it.each(["green", "pink", "yellow"] as const)(
    "defines landscape and portrait layouts for the %s artwork",
    (theme) => {
      const landscape = BUILDER_TEMPLATES[theme].landscape;
      const portrait = BUILDER_TEMPLATES[theme].portrait;

      expect(landscape).toMatchObject({
        width: 1280,
        height: 720,
        rotateArtwork: false,
        theme,
      });
      expect(portrait).toMatchObject({
        width: 720,
        height: 1280,
        rotateArtwork: true,
        theme,
      });
      expect(landscape.photoSlot.shape).toBe("circle");
      expect(portrait.photoSlot.shape).toBe("circle");
    },
  );
});
