import { describe, expect, it } from "vitest";
import { resolvePublicOrigin } from "./public-origin";

describe("resolvePublicOrigin", () => {
  it("prefers the configured application URL", () => {
    expect(
      resolvePublicOrigin(
        new Headers({ host: "internal:3000" }),
        "https://cards.example.com/",
      ),
    ).toBe("https://cards.example.com");
  });

  it("uses forwarded deployment headers when configuration is absent", () => {
    expect(
      resolvePublicOrigin(
        new Headers({
          "x-forwarded-host": "goa.example.com",
          "x-forwarded-proto": "https",
        }),
      ),
    ).toBe("https://goa.example.com");
  });

  it("keeps localhost on HTTP", () => {
    expect(resolvePublicOrigin(new Headers({ host: "localhost:3000" }))).toBe(
      "http://localhost:3000",
    );
  });

  it("falls back to the request URL when host headers are absent", () => {
    expect(
      resolvePublicOrigin(
        new Headers(),
        undefined,
        "https://goa.example.com/api/cards",
      ),
    ).toBe("https://goa.example.com");
  });
});
