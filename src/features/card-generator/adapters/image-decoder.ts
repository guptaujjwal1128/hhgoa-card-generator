import { MAX_WORKING_IMAGE_DIMENSION } from "@/utils/constants";
import { TEXT } from "@/utils/texts";
import type { DecodedPhoto } from "@/utils/types";
import { isHeicFile } from "@/utils/validation";

const loadBrowserImage = async (objectUrl: string) => {
  const image = new Image();
  image.decoding = "async";
  image.src = objectUrl;
  await image.decode();
  return image;
};

const canvasToBlob = (
  canvas: HTMLCanvasElement,
  type: string,
  quality?: number,
) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
          return;
        }
        reject(new Error(TEXT.errors.decode));
      },
      type,
      quality,
    );
  });

const downsampleImage = async (image: HTMLImageElement, source: Blob) => {
  const longestEdge = Math.max(image.naturalWidth, image.naturalHeight);
  if (longestEdge <= MAX_WORKING_IMAGE_DIMENSION) {
    return source;
  }

  const scale = MAX_WORKING_IMAGE_DIMENSION / longestEdge;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error(TEXT.errors.decode);
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, canvas.width, canvas.height);

  const keepsTransparency = source.type === "image/png";
  return canvasToBlob(
    canvas,
    keepsTransparency ? "image/png" : "image/jpeg",
    keepsTransparency ? undefined : 0.9,
  );
};

export const decodePhoto = async (file: File): Promise<DecodedPhoto> => {
  let source: Blob = file;

  if (isHeicFile(file)) {
    const { heicTo } = await import("heic-to/csp");
    source = await heicTo({
      blob: file,
      type: "image/jpeg",
      quality: 0.92,
    });
  }

  let objectUrl = URL.createObjectURL(source);

  try {
    let image = await loadBrowserImage(objectUrl);
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new Error(TEXT.errors.decode);
    }

    const normalizedSource = await downsampleImage(image, source);
    if (normalizedSource !== source) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = URL.createObjectURL(normalizedSource);
      image = await loadBrowserImage(objectUrl);
    }

    return {
      image,
      objectUrl,
      width: image.naturalWidth,
      height: image.naturalHeight,
      name: file.name,
    };
  } catch {
    URL.revokeObjectURL(objectUrl);
    throw new Error(TEXT.errors.decode);
  }
};
