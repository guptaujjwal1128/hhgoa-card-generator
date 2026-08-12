import type {
  BuilderFields,
  CropPosition,
  PreviewQuality,
} from "@/utils/types";

export const APP_NAME = "Frame in Goa";
export const EVENT_YEAR = "2026";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;
export const MAX_UPLOAD_LABEL = "15 MB";
export const MAX_WORKING_IMAGE_DIMENSION = 4096;
export const MAX_PUBLISHED_IMAGE_BYTES = 2 * 1024 * 1024;
export const PREVIEW_QUALITY: PreviewQuality = "high";
export const PREVIEW_RENDER_SCALES: Record<PreviewQuality, number> = {
  low: 0.5,
  high: 1,
};
export const PREVIEW_RENDER_SCALE = PREVIEW_RENDER_SCALES[PREVIEW_QUALITY];
export const SHARE_IMAGE_QUALITY = 0.88;
export const SHARE_IMAGE_MIN_QUALITY = 0.68;

export const GEMINI_MODEL = "gemini-3.1-flash-lite";
export const GEMINI_API_BASE_URL =
  "https://generativelanguage.googleapis.com/v1beta/models";
export const GEMINI_MAX_OUTPUT_TOKENS = 32;
export const GEMINI_THINKING_LEVEL = "minimal" as const;
export const GEMINI_REQUEST_TIMEOUT_MS = 8_000;
export const AUTO_TITLE_GENERATION_DELAY_MS = 800;
export const GENERATED_TITLE_MAX_LENGTH = 48;
export const GENERATED_TITLE_MAX_WORDS = 5;

export const ACCEPTED_IMAGE_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/heic",
  "image/heif",
] as const;

export const ACCEPTED_IMAGE_EXTENSIONS = [
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".avif",
  ".heic",
  ".heif",
] as const;

export const FILE_INPUT_ACCEPT = [
  ...ACCEPTED_IMAGE_TYPES,
  ...ACCEPTED_IMAGE_EXTENSIONS,
].join(",");

export const FIELD_LIMITS = {
  builderId: 20,
  name: 25,
  role: 25,
  stack: 148,
} as const;

export const MAX_STACK_SELECTIONS = 5;
export const STACK_OPTION_MAX_LENGTH = 25;
export const STACK_SEPARATOR = " · ";

export const BUILDER_TEXT_LAYOUT = {
  portrait: { x: 125, width: 470 },
  landscape: { x: 620, width: 410 },
} as const;

export const BUILDER_ID_BADGE = {
  width: { landscape: 320, portrait: 300 },
  height: 54,
  radius: 18,
  horizontalPadding: 16,
  labelOffsetY: -17,
  valueOffsetY: 4,
} as const;

export const POPULAR_STACKS = [
  "React",
  "Node.js",
  "Next.js",
  "TypeScript",
  "JavaScript",
  "Python",
  "AWS",
  "GCP",
  "Postgres",
  "Figma",
] as const;

export const POPULAR_ROLES = [
  "Frontend Engineer",
  "Backend Engineer",
  "Full-stack Engineer",
  "Product Manager",
  "Designer",
  "Mobile Developer",
  "UI/UX",
  "Quality Assurance",
  "Business Analyst",
  "Forward Deployed Engineer",
  "AI Developer",
  "Machine Learning Developer",
  "Data Scientist",
  "Data Analyst",
] as const;

export const createBuilderId = (seed?: string) => {
  const suffix = seed
    ? new Uint8Array(
        Array.from(
          { length: 3 },
          (_, index) => seed.charCodeAt(index % seed.length) || 47,
        ),
      )
    : globalThis.crypto?.getRandomValues
      ? globalThis.crypto.getRandomValues(new Uint8Array(3))
      : new Uint8Array([Date.now() % 256, 47, 26]);
  return `HHG-${Array.from(suffix)
    .map((value) => value.toString(16).padStart(2, "0"))
    .join("")
    .slice(0, 6)
    .toUpperCase()}`;
};

export const DEFAULT_BUILDER_FIELDS: BuilderFields = {
  builderId: "",
  name: "",
  role: "",
  stack: "",
};

export const DEFAULT_BUILDER_ORIENTATION = "landscape" as const;
export const DEFAULT_CARD_THEME = "green" as const;

export const BUILDER_ORIENTATIONS = ["landscape", "portrait"] as const;
export const CARD_THEMES = ["green", "pink", "yellow"] as const;

export const DEFAULT_CROP_POSITION: CropPosition = { x: 0, y: 0 };

export const POSITION_LIMITS = {
  min: -100,
  max: 100,
  step: 1,
} as const;

export const ZOOM_LIMITS = {
  min: 1,
  max: 3,
  step: 0.05,
} as const;

export const DOWNLOAD_FILE_NAMES = {
  basic: "hh-goa-2026-frame.png",
  builder: "hh-goa-2026-builder-id.png",
} as const;

export const ROUTES = {
  generateTitle: "/api/builder-title",
  publishCard: "/api/cards",
  share: "/share",
  xIntent: "https://x.com/intent/tweet",
} as const;

export const SHARE_HASHTAG = "FrameInGoa";
export const CARD_OBJECT_PREFIX = "cards";
export const SHARE_ID_PATTERN = /^(p|b|bl|bp)-[a-f0-9]{32}$/;
export const SHARE_CARD_PREFIXES = {
  basic: "p",
  "builder-landscape": "bl",
  "builder-portrait": "bp",
} as const;
export const SHARE_CACHE_CONTROL = "public, max-age=31536000, immutable";

export const RATE_LIMIT = {
  windowMs: 60_000,
  maximumRequests: 10,
} as const;

export const TITLE_RATE_LIMIT = {
  windowMs: 60_000,
  maximumRequests: 6,
} as const;
