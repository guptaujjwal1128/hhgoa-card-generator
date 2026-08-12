import type { CropPixels, CropPosition } from "@/utils/types";

const clamp = (value: number, minimum: number, maximum: number) =>
  Math.min(Math.max(value, minimum), maximum);

export const calculateCoverCrop = (
  imageWidth: number,
  imageHeight: number,
  targetWidth: number,
  targetHeight: number,
): CropPixels => {
  const imageAspect = imageWidth / imageHeight;
  const targetAspect = targetWidth / targetHeight;

  if (imageAspect > targetAspect) {
    const width = imageHeight * targetAspect;
    return {
      x: (imageWidth - width) / 2,
      y: 0,
      width,
      height: imageHeight,
    };
  }

  const height = imageWidth / targetAspect;
  return {
    x: 0,
    y: (imageHeight - height) / 2,
    width: imageWidth,
    height,
  };
};

export const sanitizeCropPixels = (
  crop: CropPixels,
  imageWidth: number,
  imageHeight: number,
): CropPixels => {
  const width = clamp(crop.width, 1, imageWidth);
  const height = clamp(crop.height, 1, imageHeight);

  return {
    x: clamp(crop.x, 0, imageWidth - width),
    y: clamp(crop.y, 0, imageHeight - height),
    width,
    height,
  };
};

export const calculatePositionedCrop = (
  imageWidth: number,
  imageHeight: number,
  targetWidth: number,
  targetHeight: number,
  zoom: number,
  position: CropPosition,
): CropPixels => {
  const coverCrop = calculateCoverCrop(
    imageWidth,
    imageHeight,
    targetWidth,
    targetHeight,
  );
  const safeZoom = Math.max(1, zoom);
  const width = coverCrop.width / safeZoom;
  const height = coverCrop.height / safeZoom;
  const horizontalProgress = (clamp(position.x, -100, 100) + 100) / 200;
  const verticalProgress = (clamp(position.y, -100, 100) + 100) / 200;

  return {
    x: (imageWidth - width) * horizontalProgress,
    y: (imageHeight - height) * verticalProgress,
    width,
    height,
  };
};
