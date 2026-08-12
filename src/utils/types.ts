import type { StaticImageData } from "next/image";

export type CardFormat = "basic" | "builder";
export type PublishedCardVariant =
  "basic" | "builder-landscape" | "builder-portrait";
export type CardTheme = "green" | "pink" | "yellow";
export type BuilderOrientation = "landscape" | "portrait";
export type PreviewQuality = "low" | "high";

export type CropPosition = {
  x: number;
  y: number;
};

export type CropPixels = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type BuilderFields = {
  builderId: string;
  name: string;
  role: string;
  stack: string;
};

export type TextSlot = {
  x: number;
  y: number;
  width: number;
};

export type BuilderTextSlots = {
  builderId: TextSlot;
  name: TextSlot;
  roleLabel: TextSlot;
  role: TextSlot;
  stackLabel: TextSlot;
  stack: TextSlot;
  titleLabel: TextSlot;
  title: TextSlot;
};

export type PhotoSlot = {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
  shape: "circle" | "rounded";
};

type BaseTemplate = {
  id: CardFormat;
  label: string;
  description: string;
  width: number;
  height: number;
  photoSlot: PhotoSlot;
};

export type BasicTemplate = BaseTemplate & {
  id: "basic";
  theme: CardTheme;
  frameAsset: StaticImageData;
};

export type BuilderTemplate = BaseTemplate & {
  id: "builder";
  orientation: BuilderOrientation;
  theme: CardTheme;
  frameAsset: StaticImageData;
  rotateArtwork: boolean;
  textColor: string;
  accentColor: string;
  textSlots: BuilderTextSlots;
};

export type CardTemplate = BasicTemplate | BuilderTemplate;

export type DecodedPhoto = {
  image: HTMLImageElement;
  objectUrl: string;
  width: number;
  height: number;
  name: string;
};

export type GeneratorStatus =
  | "idle"
  | "decoding"
  | "generating-title"
  | "ready"
  | "exporting"
  | "publishing";

export type RenderCardOptions = {
  canvas: HTMLCanvasElement;
  template: CardTemplate;
  photo: DecodedPhoto | null;
  cropPixels: CropPixels | null;
  builderFields: BuilderFields;
  builderTitle: string;
  outputScale?: number;
};

export type PublishedCard = {
  id: string;
  shareUrl: string;
};

export type BuilderTitleRequest = Pick<
  BuilderFields,
  "name" | "role" | "stack"
> & {
  previousTitle?: string;
};

export type BuilderTitleResponse = {
  title: string;
};

export type GeminiGenerateContentResponse = {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
    finishReason?: string;
  }>;
};

export type GeminiErrorResponse = {
  error?: {
    code?: number;
    message?: string;
    status?: string;
  };
};
