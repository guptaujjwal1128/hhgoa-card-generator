import { describe, expect, it } from "vitest";
import {
  builderFieldsSchema,
  generatedTitleSchema,
  shareIdSchema,
  validatePhotoFile,
} from "@/utils/validation";
import { FIELD_LIMITS, MAX_UPLOAD_BYTES } from "@/utils/constants";

describe("builderFieldsSchema", () => {
  it("accepts a complete Builder card identity", () => {
    expect(
      builderFieldsSchema.safeParse({
        builderId: "HHG-026",
        name: "Aarav Gupta",
        role: "Frontend Engineer",
        stack: "Next.js · TypeScript · Canvas",
      }).success,
    ).toBe(true);
  });

  it.each(["builderId", "name", "role", "stack"] as const)(
    "requires %s before export",
    (field) => {
      const fields = {
        builderId: "HHG-026",
        name: "Aarav Gupta",
        role: "Frontend Engineer",
        stack: "Next.js",
        [field]: "",
      };

      expect(builderFieldsSchema.safeParse(fields).success).toBe(false);
    },
  );
});

describe("validatePhotoFile", () => {
  it.each([
    ["photo.jpg", "image/jpeg"],
    ["photo.png", "image/png"],
    ["photo.webp", "image/webp"],
    ["photo.avif", "image/avif"],
    ["photo.heic", "image/heic"],
    ["photo.heif", "image/heif"],
  ])("accepts %s uploads", (name, type) => {
    const file = new File([new Uint8Array([1, 2, 3])], name, { type });

    expect(validatePhotoFile(file)).toBeNull();
  });

  it.each(["photo.jpg", "photo.png", "photo.webp", "photo.avif", "photo.heic"])(
    "accepts %s when the browser omits the MIME type",
    (name) => {
      const file = new File([new Uint8Array([1, 2, 3])], name);

      expect(validatePhotoFile(file)).toBeNull();
    },
  );

  it("rejects unsupported files", () => {
    const file = new File(["not an image"], "photo.gif", {
      type: "image/gif",
    });

    expect(validatePhotoFile(file)).toContain("not supported");
  });

  it("rejects files larger than the upload limit", () => {
    const file = new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "large.jpg", {
      type: "image/jpeg",
    });

    expect(validatePhotoFile(file)).toContain("larger than");
  });
});

describe("text validation", () => {
  it.each([
    ["name", FIELD_LIMITS.name],
    ["role", FIELD_LIMITS.role],
    ["stack", FIELD_LIMITS.stack],
  ] as const)("enforces the %s character limit", (field, limit) => {
    const result = builderFieldsSchema.safeParse({
      builderId: "HHG-ABC123",
      name: "Ada",
      role: "Engineer",
      stack: "React",
      [field]: "x".repeat(limit + 1),
    });

    expect(result.success).toBe(false);
  });

  it("accepts a concise generated title", () => {
    expect(generatedTitleSchema.safeParse("Tropical Stack Pilot").success).toBe(
      true,
    );
  });

  it("rejects a generated title with too many words", () => {
    expect(
      generatedTitleSchema.safeParse("One Two Three Four Five Six").success,
    ).toBe(false);
  });
});

describe("shareIdSchema", () => {
  it.each(["p", "b", "bl", "bp"])("accepts the %s card prefix", (prefix) => {
    expect(
      shareIdSchema.safeParse(`${prefix}-0123456789abcdef0123456789abcdef`)
        .success,
    ).toBe(true);
  });

  it.each([
    "p-too-short",
    "x-0123456789abcdef0123456789abcdef",
    "p-0123456789ABCDEF0123456789ABCDEF",
  ])("rejects invalid share ID %s", (id) => {
    expect(shareIdSchema.safeParse(id).success).toBe(false);
  });
});
