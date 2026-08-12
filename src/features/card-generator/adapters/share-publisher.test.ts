import { afterEach, describe, expect, it, vi } from "vitest";
import { MAX_PUBLISHED_IMAGE_BYTES } from "@/utils/constants";
import { publishCard } from "./share-publisher";

const makeCanvas = (
  width: number,
  height: number,
  blobs: Blob[],
  qualities: number[] = [],
) =>
  ({
    width,
    height,
    toBlob: (callback: BlobCallback, _type?: string, quality?: number) => {
      qualities.push(quality ?? 0);
      callback(blobs.shift() ?? null);
    },
  }) as unknown as HTMLCanvasElement;

afterEach(() => {
  vi.restoreAllMocks();
});

describe("publishCard", () => {
  it.each([
    ["basic", 1200, 1200, "basic"],
    ["builder", 1280, 720, "builder-landscape"],
    ["builder", 720, 1280, "builder-portrait"],
  ] as const)(
    "publishes a %s %sx%s canvas as %s",
    async (format, width, height, expectedVariant) => {
      const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
        new Response(
          JSON.stringify({
            id: "p-0123456789abcdef0123456789abcdef",
            shareUrl: "https://example.com/share/card",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } },
        ),
      );
      const canvas = makeCanvas(width, height, [
        new Blob([new Uint8Array([0xff, 0xd8, 0xff])], {
          type: "image/jpeg",
        }),
      ]);

      await expect(publishCard(canvas, format)).resolves.toMatchObject({
        shareUrl: "https://example.com/share/card",
      });

      const [, request] = fetchMock.mock.calls[0];
      const body = request?.body as FormData;
      expect(body.get("format")).toBe(expectedVariant);
      expect(body.get("image")).toBeInstanceOf(File);
    },
  );

  it("reduces JPEG quality until the image fits the publishing limit", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ id: "id", shareUrl: "https://example.com/share/id" }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );
    const qualities: number[] = [];
    const canvas = makeCanvas(
      1200,
      1200,
      [
        new Blob([new Uint8Array(MAX_PUBLISHED_IMAGE_BYTES + 1)]),
        new Blob([new Uint8Array([1, 2, 3])]),
      ],
      qualities,
    );

    await publishCard(canvas, "basic");

    expect(qualities).toEqual([0.88, 0.8]);
  });

  it("surfaces publishing errors from the API", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Storage unavailable." }), {
        status: 503,
        headers: { "Content-Type": "application/json" },
      }),
    );
    const canvas = makeCanvas(1200, 1200, [new Blob(["image"])]);

    await expect(publishCard(canvas, "basic")).rejects.toThrow(
      "Storage unavailable.",
    );
  });
});
