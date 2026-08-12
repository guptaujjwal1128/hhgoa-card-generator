import { afterEach, describe, expect, it, vi } from "vitest";
import { requestBuilderTitle } from "./title-generator";

const input = {
  name: "Ada Lovelace",
  role: "Protocol Engineer",
  stack: "React · TypeScript",
};

afterEach(() => {
  vi.restoreAllMocks();
});

describe("requestBuilderTitle", () => {
  it("posts builder context and returns the generated title", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ title: "Protocol Pirate" }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(requestBuilderTitle(input)).resolves.toBe("Protocol Pirate");

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/builder-title");
    expect(request?.method).toBe("POST");
    expect(JSON.parse(String(request?.body))).toEqual(input);
  });

  it("surfaces the API error message", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Slow down." }), {
        status: 429,
        headers: { "Content-Type": "application/json" },
      }),
    );

    await expect(requestBuilderTitle(input)).rejects.toThrow("Slow down.");
  });
});
