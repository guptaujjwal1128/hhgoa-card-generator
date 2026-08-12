import { describe, expect, it } from "vitest";
import {
  buildBuilderTitlePrompt,
  normalizeGeneratedTitle,
} from "./builder-title";

describe("buildBuilderTitlePrompt", () => {
  it("includes only the compact builder context", () => {
    const prompt = buildBuilderTitlePrompt({
      name: "Ada Lovelace",
      role: "Protocol Engineer",
      stack: "React · TypeScript",
    });

    expect(prompt).toContain("Name: Ada Lovelace");
    expect(prompt).toContain("Role: Protocol Engineer");
    expect(prompt).toContain("Tech: React · TypeScript");
  });

  it("includes the previous title when requesting a different result", () => {
    const prompt = buildBuilderTitlePrompt({
      name: "Ada Lovelace",
      role: "Protocol Engineer",
      stack: "React",
      previousTitle: "Tropical Architect",
    });

    expect(prompt).toContain("Previous: Tropical Architect");
  });
});

describe("normalizeGeneratedTitle", () => {
  it("removes model formatting and extra output", () => {
    expect(
      normalizeGeneratedTitle('**"Tropical Protocol Pirate!"**\nDone'),
    ).toBe("Tropical Protocol Pirate");
  });

  it("collapses whitespace and removes trailing punctuation", () => {
    expect(normalizeGeneratedTitle("  Goa   Cloud   Captain!!!  ")).toBe(
      "Goa Cloud Captain",
    );
  });
});
