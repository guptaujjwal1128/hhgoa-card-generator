import { describe, expect, it } from "vitest";
import {
  calculateCoverCrop,
  calculatePositionedCrop,
  sanitizeCropPixels,
} from "./crop";

describe("calculateCoverCrop", () => {
  it("crops a landscape image from the horizontal center for a square slot", () => {
    expect(calculateCoverCrop(2000, 1000, 1, 1)).toEqual({
      x: 500,
      y: 0,
      width: 1000,
      height: 1000,
    });
  });

  it("crops a portrait image from the vertical center for a wide slot", () => {
    expect(calculateCoverCrop(1000, 2000, 3, 2)).toEqual({
      x: 0,
      y: 666.6666666666667,
      width: 1000,
      height: 666.6666666666666,
    });
  });

  it("keeps a matching aspect ratio uncropped", () => {
    expect(calculateCoverCrop(1200, 1200, 400, 400)).toEqual({
      x: 0,
      y: 0,
      width: 1200,
      height: 1200,
    });
  });
});

describe("sanitizeCropPixels", () => {
  it("keeps crop coordinates inside the decoded image", () => {
    expect(
      sanitizeCropPixels(
        { x: -100, y: 950, width: 800, height: 500 },
        1000,
        1200,
      ),
    ).toEqual({ x: 0, y: 700, width: 800, height: 500 });
  });

  it("clamps crop dimensions to the source image", () => {
    expect(
      sanitizeCropPixels({ x: 40, y: 50, width: 2000, height: -10 }, 1000, 800),
    ).toEqual({ x: 0, y: 50, width: 1000, height: 1 });
  });
});

describe("calculatePositionedCrop", () => {
  it("centers the cover crop at the default slider positions", () => {
    expect(
      calculatePositionedCrop(2000, 1000, 1, 1, 1, { x: 0, y: 0 }),
    ).toEqual({
      x: 500,
      y: 0,
      width: 1000,
      height: 1000,
    });
  });

  it("uses X, Y, and zoom to select a smaller source region", () => {
    expect(
      calculatePositionedCrop(2000, 1000, 1, 1, 2, { x: 100, y: -100 }),
    ).toEqual({
      x: 1500,
      y: 0,
      width: 500,
      height: 500,
    });
  });

  it("clamps out-of-range controls and ignores zoom below one", () => {
    expect(
      calculatePositionedCrop(2000, 1000, 1, 1, 0.25, {
        x: 500,
        y: -500,
      }),
    ).toEqual({ x: 1000, y: 0, width: 1000, height: 1000 });
  });
});
