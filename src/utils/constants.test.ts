import { describe, expect, it, vi } from "vitest";
import { createBuilderId } from "@/utils/constants";

describe("createBuilderId", () => {
  it("creates a stable ID for a supplied seed", () => {
    expect(createBuilderId("Ada")).toBe(createBuilderId("Ada"));
  });

  it("creates an HH Goa ID with six hexadecimal characters", () => {
    vi.spyOn(globalThis.crypto, "getRandomValues").mockImplementation(
      (array) => {
        (array as Uint8Array).set([0xab, 0xcd, 0xef]);
        return array;
      },
    );

    expect(createBuilderId()).toBe("HHG-ABCDEF");
  });
});
