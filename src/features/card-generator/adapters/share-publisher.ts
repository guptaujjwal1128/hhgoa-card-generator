import {
  MAX_PUBLISHED_IMAGE_BYTES,
  ROUTES,
  SHARE_IMAGE_MIN_QUALITY,
  SHARE_IMAGE_QUALITY,
} from "@/utils/constants";
import { getPublishedCardVariant } from "@/features/card-generator/core/share-card";
import { TEXT } from "@/utils/texts";
import type { CardFormat, PublishedCard } from "@/utils/types";

const canvasToJpeg = (canvas: HTMLCanvasElement, quality: number) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error(TEXT.errors.publish));
      },
      "image/jpeg",
      quality,
    );
  });

const createShareImage = async (canvas: HTMLCanvasElement) => {
  let quality = SHARE_IMAGE_QUALITY;
  let blob = await canvasToJpeg(canvas, quality);

  while (
    blob.size > MAX_PUBLISHED_IMAGE_BYTES &&
    quality > SHARE_IMAGE_MIN_QUALITY
  ) {
    quality = Math.max(SHARE_IMAGE_MIN_QUALITY, quality - 0.08);
    blob = await canvasToJpeg(canvas, quality);
  }

  if (blob.size > MAX_PUBLISHED_IMAGE_BYTES) {
    throw new Error(TEXT.errors.publish);
  }

  return blob;
};

export const publishCard = async (
  canvas: HTMLCanvasElement,
  format: CardFormat,
): Promise<PublishedCard> => {
  const image = await createShareImage(canvas);
  const body = new FormData();
  body.set(
    "format",
    getPublishedCardVariant(format, canvas.width, canvas.height),
  );
  body.set("image", image, `hh-goa-${format}.jpg`);

  const response = await fetch(ROUTES.publishCard, {
    method: "POST",
    body,
  });

  const payload = (await response.json().catch(() => null)) as
    (PublishedCard & { error?: string }) | null;

  if (!response.ok || !payload?.shareUrl) {
    throw new Error(payload?.error || TEXT.errors.publish);
  }

  return payload;
};
