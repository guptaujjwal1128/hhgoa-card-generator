import { generateTitleWithGemini } from "@/features/card-generator/adapters/gemini-title-generator";
import { TITLE_RATE_LIMIT } from "@/utils/constants";
import { TEXT } from "@/utils/texts";
import { builderTitleRequestSchema } from "@/utils/validation";

export const runtime = "nodejs";

type RateLimitEntry = {
  count: number;
  resetsAt: number;
};

const rateLimits = new Map<string, RateLimitEntry>();

const isRateLimited = (request: Request) => {
  const now = Date.now();
  const forwardedFor = request.headers.get("x-forwarded-for");
  const clientId = forwardedFor?.split(",")[0]?.trim() || "anonymous";
  const current = rateLimits.get(clientId);

  if (!current || current.resetsAt <= now) {
    rateLimits.set(clientId, {
      count: 1,
      resetsAt: now + TITLE_RATE_LIMIT.windowMs,
    });
    return false;
  }

  current.count += 1;
  return current.count > TITLE_RATE_LIMIT.maximumRequests;
};

export async function POST(request: Request) {
  if (isRateLimited(request)) {
    return Response.json(
      { error: TEXT.errors.tooManyTitleRequests },
      { status: 429 },
    );
  }

  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      { error: TEXT.errors.titleServiceUnavailable },
      { status: 503 },
    );
  }

  try {
    const input = builderTitleRequestSchema.safeParse(await request.json());
    if (!input.success) {
      return Response.json(
        { error: TEXT.errors.requiredTitleFields },
        { status: 400 },
      );
    }

    const title = await generateTitleWithGemini(input.data, apiKey);
    return Response.json(
      { title },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("Builder title generation failed.", error);

    return Response.json(
      { error: TEXT.errors.titleGeneration },
      { status: 502 },
    );
  }
}
