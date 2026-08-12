import { randomUUID } from "node:crypto";
import { z } from "zod";
import { uploadPublishedCard } from "@/features/card-generator/adapters/google-cloud-storage";
import {
  getShareIdPrefix,
  isJpeg,
} from "@/features/card-generator/core/share-card";
import { resolvePublicOrigin } from "@/features/card-generator/core/public-origin";
import {
  MAX_PUBLISHED_IMAGE_BYTES,
  RATE_LIMIT,
  ROUTES,
} from "@/utils/constants";
import { TEXT } from "@/utils/texts";

export const runtime = "nodejs";

const formatSchema = z.enum(["basic", "builder-landscape", "builder-portrait"]);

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
      resetsAt: now + RATE_LIMIT.windowMs,
    });
    return false;
  }

  current.count += 1;
  return current.count > RATE_LIMIT.maximumRequests;
};

export async function POST(request: Request) {
  if (isRateLimited(request)) {
    return Response.json(
      { error: "Too many share requests. Wait a minute and try again." },
      { status: 429 },
    );
  }

  try {
    const body = await request.formData();
    const formatResult = formatSchema.safeParse(body.get("format"));
    const image = body.get("image");

    if (!formatResult.success || !(image instanceof File)) {
      return Response.json({ error: TEXT.errors.publish }, { status: 400 });
    }

    if (
      image.type !== "image/jpeg" ||
      image.size === 0 ||
      image.size > MAX_PUBLISHED_IMAGE_BYTES
    ) {
      return Response.json({ error: TEXT.errors.publish }, { status: 400 });
    }

    const bytes = new Uint8Array(await image.arrayBuffer());
    if (!isJpeg(bytes)) {
      return Response.json({ error: TEXT.errors.publish }, { status: 400 });
    }

    const prefix = getShareIdPrefix(formatResult.data);
    const id = `${prefix}-${randomUUID().replaceAll("-", "")}`;
    await uploadPublishedCard(id, Buffer.from(bytes));

    return Response.json({
      id,
      shareUrl: `${resolvePublicOrigin(
        request.headers,
        process.env.NEXT_PUBLIC_APP_URL,
        request.url,
      )}${ROUTES.share}/${id}`,
    });
  } catch (error) {
    const isMissingConfiguration =
      error instanceof Error &&
      (error.message.includes("GCP_CARD_BUCKET") ||
        error.message.includes("Could not load the default credentials"));

    return Response.json(
      {
        error: isMissingConfiguration
          ? TEXT.errors.storageUnavailable
          : TEXT.errors.publish,
      },
      { status: isMissingConfiguration ? 503 : 500 },
    );
  }
}
