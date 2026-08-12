import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/features/card-generator/adapters/google-cloud-storage", () => ({
  uploadPublishedCard: vi.fn(),
}));

import { uploadPublishedCard } from "@/features/card-generator/adapters/google-cloud-storage";
import { POST } from "./route";

const mockedUpload = vi.mocked(uploadPublishedCard);

const createRequest = (
  format: string,
  bytes: Uint8Array,
  type = "image/jpeg",
  clientId = crypto.randomUUID(),
) => {
  const body = new FormData();
  const imageBuffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(imageBuffer).set(bytes);
  body.set("format", format);
  body.set("image", new File([imageBuffer], "card.jpg", { type }));

  return new Request("http://localhost:3000/api/cards", {
    method: "POST",
    headers: { "x-forwarded-for": clientId },
    body,
  });
};

beforeEach(() => {
  mockedUpload.mockReset().mockResolvedValue(undefined);
  process.env.NEXT_PUBLIC_APP_URL = "https://cards.example.com/";
});

describe("POST /api/cards", () => {
  it.each([
    ["basic", "p"],
    ["builder-landscape", "bl"],
    ["builder-portrait", "bp"],
  ])("publishes %s cards with the %s prefix", async (format, prefix) => {
    const response = await POST(
      createRequest(format, new Uint8Array([0xff, 0xd8, 0xff, 0xe0])),
    );
    const payload = (await response.json()) as {
      id: string;
      shareUrl: string;
    };

    expect(response.status).toBe(200);
    expect(payload.id).toMatch(new RegExp(`^${prefix}-[a-f0-9]{32}$`));
    expect(payload.shareUrl).toBe(
      `https://cards.example.com/share/${payload.id}`,
    );
    expect(mockedUpload).toHaveBeenCalledOnce();
  });

  it("rejects files whose bytes are not JPEG", async () => {
    const response = await POST(
      createRequest("basic", new Uint8Array([0x89, 0x50, 0x4e, 0x47])),
    );

    expect(response.status).toBe(400);
    expect(mockedUpload).not.toHaveBeenCalled();
  });

  it("rejects unsupported card variants", async () => {
    const response = await POST(
      createRequest("team", new Uint8Array([0xff, 0xd8, 0xff])),
    );

    expect(response.status).toBe(400);
  });
});
