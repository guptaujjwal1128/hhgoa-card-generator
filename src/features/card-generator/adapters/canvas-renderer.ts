import {
  calculateCoverCrop,
  sanitizeCropPixels,
} from "@/features/card-generator/core/crop";
import { BUILDER_ID_BADGE } from "@/utils/constants";
import { TEXT } from "@/utils/texts";
import { THEME } from "@/utils/theme";
import type {
  BasicTemplate,
  BuilderFields,
  BuilderTemplate,
  CropPixels,
  DecodedPhoto,
  PhotoSlot,
  RenderCardOptions,
  TextSlot,
} from "@/utils/types";

const artworkCache = new Map<string, Promise<HTMLImageElement>>();

const loadImage = (source: string) => {
  const cachedImage = artworkCache.get(source);
  if (cachedImage) {
    return cachedImage;
  }

  const imagePromise = new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    image.onload = () => resolve(image);
    image.onerror = () =>
      reject(new Error("Card artwork could not be loaded."));
    image.src = source;
  });

  artworkCache.set(source, imagePromise);
  return imagePromise;
};

const getCanvasFonts = () => {
  if (typeof document === "undefined") {
    return { display: "serif", body: "monospace" };
  }

  const styles = getComputedStyle(document.body);
  return {
    display: styles.getPropertyValue("--font-display").trim() || "serif",
    body: styles.getPropertyValue("--font-body").trim() || "monospace",
  };
};

const roundedRect = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) => {
  const safeRadius = Math.min(radius, width / 2, height / 2);
  context.beginPath();
  context.roundRect(x, y, width, height, safeRadius);
  context.closePath();
};

const clipPhotoSlot = (context: CanvasRenderingContext2D, slot: PhotoSlot) => {
  if (slot.shape === "circle") {
    context.beginPath();
    context.arc(
      slot.x + slot.width / 2,
      slot.y + slot.height / 2,
      Math.min(slot.radius, slot.width / 2, slot.height / 2),
      0,
      Math.PI * 2,
    );
    context.closePath();
    context.clip();
    return;
  }

  roundedRect(context, slot.x, slot.y, slot.width, slot.height, slot.radius);
  context.clip();
};

const drawPhoto = (
  context: CanvasRenderingContext2D,
  photo: DecodedPhoto,
  slot: PhotoSlot,
  cropPixels: CropPixels | null,
) => {
  const crop = sanitizeCropPixels(
    cropPixels ??
      calculateCoverCrop(photo.width, photo.height, slot.width, slot.height),
    photo.width,
    photo.height,
  );

  context.save();
  clipPhotoSlot(context, slot);
  context.drawImage(
    photo.image,
    crop.x,
    crop.y,
    crop.width,
    crop.height,
    slot.x,
    slot.y,
    slot.width,
    slot.height,
  );
  context.restore();
};

const setFittedFont = (
  context: CanvasRenderingContext2D,
  text: string,
  maximumWidth: number,
  maximumSize: number,
  minimumSize: number,
  weight: number,
  family: string,
) => {
  let size = maximumSize;
  do {
    context.font = `${weight} ${size}px ${family}`;
    if (context.measureText(text).width <= maximumWidth) {
      break;
    }
    size -= 2;
  } while (size > minimumSize);
};

const drawLabel = (
  context: CanvasRenderingContext2D,
  text: string,
  slot: TextSlot,
  color: string,
  family: string,
) => {
  context.fillStyle = color;
  context.font = `700 17px ${family}`;
  context.fillText(text, slot.x, slot.y, slot.width);
};

const drawValue = (
  context: CanvasRenderingContext2D,
  text: string,
  slot: TextSlot,
  color: string,
  family: string,
  maximumSize: number,
  minimumSize: number,
) => {
  context.fillStyle = color;
  setFittedFont(
    context,
    text,
    slot.width,
    maximumSize,
    minimumSize,
    700,
    family,
  );
  context.fillText(text, slot.x, slot.y, slot.width);
};

const drawBuilderFields = (
  context: CanvasRenderingContext2D,
  template: BuilderTemplate,
  fields: BuilderFields,
  builderTitle: string,
) => {
  const fonts = getCanvasFonts();
  const slots = template.textSlots;
  const builderId = fields.builderId.trim().toUpperCase();
  const name = fields.name.trim().toUpperCase() || TEXT.card.fallbackName;
  const role = fields.role.trim().toUpperCase() || TEXT.card.fallbackRole;
  const stack = fields.stack.trim().toUpperCase();
  const title = builderTitle.trim().toUpperCase() || TEXT.card.fallbackTitle;
  const isPortrait = template.orientation === "portrait";

  context.save();
  context.textBaseline = "alphabetic";
  context.shadowColor = "rgba(0, 0, 0, 0.24)";
  context.shadowBlur = 2;
  context.shadowOffsetY = 2;

  context.fillStyle = template.accentColor;
  roundedRect(
    context,
    slots.builderId.x,
    slots.builderId.y - 36,
    Math.min(
      slots.builderId.width,
      BUILDER_ID_BADGE.width[template.orientation],
    ),
    BUILDER_ID_BADGE.height,
    BUILDER_ID_BADGE.radius,
  );
  context.fill();
  context.shadowColor = "transparent";
  context.fillStyle =
    template.theme === "green" ? THEME.colors.green : THEME.colors.white;
  context.font = `700 11px ${fonts.body}`;
  context.fillText(
    TEXT.card.builderId,
    slots.builderId.x + BUILDER_ID_BADGE.horizontalPadding,
    slots.builderId.y + BUILDER_ID_BADGE.labelOffsetY,
  );
  context.font = `700 ${isPortrait ? 18 : 17}px ${fonts.body}`;
  context.fillText(
    `#${builderId || TEXT.card.fallbackBuilderId}`,
    slots.builderId.x + BUILDER_ID_BADGE.horizontalPadding,
    slots.builderId.y + BUILDER_ID_BADGE.valueOffsetY,
  );

  drawValue(
    context,
    name,
    slots.name,
    template.textColor,
    fonts.display,
    isPortrait ? 64 : 66,
    36,
  );

  drawLabel(
    context,
    TEXT.card.role,
    slots.roleLabel,
    template.accentColor,
    fonts.body,
  );
  drawValue(
    context,
    role,
    slots.role,
    template.textColor,
    fonts.body,
    isPortrait ? 28 : 26,
    18,
  );

  drawLabel(
    context,
    TEXT.card.stack,
    slots.stackLabel,
    template.accentColor,
    fonts.body,
  );
  drawValue(
    context,
    stack || "YOUR STACK",
    slots.stack,
    template.textColor,
    fonts.body,
    isPortrait ? 25 : 23,
    16,
  );

  drawLabel(
    context,
    TEXT.card.builderClass,
    slots.titleLabel,
    template.accentColor,
    fonts.body,
  );
  drawValue(
    context,
    title,
    slots.title,
    template.textColor,
    fonts.body,
    isPortrait ? 30 : 28,
    18,
  );
  context.restore();
};

const renderBasic = async (
  context: CanvasRenderingContext2D,
  template: BasicTemplate,
  photo: DecodedPhoto | null,
  cropPixels: CropPixels | null,
) => {
  const frame = await loadImage(template.frameAsset.src);
  context.fillStyle = THEME.colors.cream;
  context.fillRect(0, 0, template.width, template.height);
  context.drawImage(frame, 0, 0, template.width, template.height);

  if (photo) {
    drawPhoto(context, photo, template.photoSlot, cropPixels);
  }
};

const renderBuilder = async (
  context: CanvasRenderingContext2D,
  template: BuilderTemplate,
  photo: DecodedPhoto | null,
  cropPixels: CropPixels | null,
  fields: BuilderFields,
  builderTitle: string,
) => {
  const artwork = await loadImage(template.frameAsset.src);
  context.fillStyle = THEME.colors.cream;
  context.fillRect(0, 0, template.width, template.height);

  if (template.rotateArtwork) {
    context.save();
    context.translate(template.width, 0);
    context.rotate(Math.PI / 2);
    context.drawImage(artwork, 0, 0, artwork.width, artwork.height);
    context.restore();
  } else {
    context.drawImage(artwork, 0, 0, template.width, template.height);
  }

  if (photo) {
    drawPhoto(context, photo, template.photoSlot, cropPixels);
  }

  drawBuilderFields(context, template, fields, builderTitle);
};

export const renderCard = async ({
  canvas,
  template,
  photo,
  cropPixels,
  builderFields,
  builderTitle,
  outputScale = 1,
}: RenderCardOptions) => {
  canvas.width = Math.round(template.width * outputScale);
  canvas.height = Math.round(template.height * outputScale);

  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error("Canvas is not available in this browser.");
  }

  if (typeof document !== "undefined" && document.fonts) {
    await document.fonts.ready;
  }

  context.setTransform(outputScale, 0, 0, outputScale, 0, 0);
  context.clearRect(0, 0, template.width, template.height);
  context.textBaseline = "alphabetic";

  if (template.id === "basic") {
    await renderBasic(context, template, photo, cropPixels);
    return;
  }

  await renderBuilder(
    context,
    template,
    photo,
    cropPixels,
    builderFields,
    builderTitle,
  );
};
