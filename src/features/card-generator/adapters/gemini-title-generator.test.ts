import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { GEMINI_MODEL, GEMINI_THINKING_LEVEL } from "@/utils/constants";
import { generateTitleWithGemini } from "./gemini-title-generator";

const input = {
  name: "Ada Lovelace",
  role: "Protocol Engineer",
  stack: "React · TypeScript",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("generateTitleWithGemini", () => {
  it("uses the configured low-cost model and normalizes its response", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          candidates: [
            { content: { parts: [{ text: "**Goa Stack Pilot!**" }] } },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(generateTitleWithGemini(input, "test-key")).resolves.toBe(
      "Goa Stack Pilot",
    );

    const [url, request] = fetchMock.mock.calls[0];
    expect(String(url)).toContain(`/models/${GEMINI_MODEL}:generateContent`);
    const body = JSON.parse(String(request?.body));
    expect(body.generationConfig).toMatchObject({
      maxOutputTokens: 32,
      thinkingConfig: { thinkingLevel: GEMINI_THINKING_LEVEL },
    });
    expect(request?.headers).toMatchObject({ "x-goog-api-key": "test-key" });
  });

  it("includes the provider message when Gemini rejects a request", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ error: { message: "Model is unavailable." } }),
        { status: 404, headers: { "Content-Type": "application/json" } },
      ),
    );

    await expect(generateTitleWithGemini(input, "test-key")).rejects.toThrow(
      "404: Model is unavailable.",
    );
  });

  it("rejects an empty model response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ candidates: [] }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(generateTitleWithGemini(input, "test-key")).rejects.toThrow();
  });
});
