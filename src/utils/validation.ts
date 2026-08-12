import { z } from "zod";
import {
  ACCEPTED_IMAGE_EXTENSIONS,
  ACCEPTED_IMAGE_TYPES,
  FIELD_LIMITS,
  GENERATED_TITLE_MAX_LENGTH,
  GENERATED_TITLE_MAX_WORDS,
  MAX_UPLOAD_BYTES,
  SHARE_ID_PATTERN,
} from "@/utils/constants";
import { TEXT } from "@/utils/texts";
import type { BuilderFields } from "@/utils/types";

const hasAcceptedExtension = (fileName: string) => {
  const normalizedName = fileName.toLowerCase();
  return ACCEPTED_IMAGE_EXTENSIONS.some((extension) =>
    normalizedName.endsWith(extension),
  );
};

export const builderFieldsSchema = z.object({
  builderId: z.string().trim().min(1).max(FIELD_LIMITS.builderId),
  name: z.string().trim().min(1).max(FIELD_LIMITS.name),
  role: z.string().trim().min(1).max(FIELD_LIMITS.role),
  stack: z.string().trim().min(1).max(FIELD_LIMITS.stack),
});

export const isBuilderFieldsValid = (fields: BuilderFields) =>
  builderFieldsSchema.safeParse(fields).success;

export const builderTitleRequestSchema = builderFieldsSchema
  .pick({
    name: true,
    role: true,
    stack: true,
  })
  .extend({
    previousTitle: z.string().trim().max(GENERATED_TITLE_MAX_LENGTH).optional(),
  });

export const generatedTitleSchema = z
  .string()
  .trim()
  .min(2)
  .max(GENERATED_TITLE_MAX_LENGTH)
  .refine(
    (title) => title.split(/\s+/).length <= GENERATED_TITLE_MAX_WORDS,
    "Generated title has too many words.",
  );

export const shareIdSchema = z.string().regex(SHARE_ID_PATTERN);

export const isHeicFile = (file: File) => {
  const normalizedType = file.type.toLowerCase();
  const normalizedName = file.name.toLowerCase();

  return (
    normalizedType === "image/heic" ||
    normalizedType === "image/heif" ||
    normalizedName.endsWith(".heic") ||
    normalizedName.endsWith(".heif")
  );
};

export const validatePhotoFile = (file: File): string | null => {
  if (file.size > MAX_UPLOAD_BYTES) {
    return TEXT.errors.tooLarge;
  }

  const hasAcceptedMime = ACCEPTED_IMAGE_TYPES.includes(
    file.type.toLowerCase() as (typeof ACCEPTED_IMAGE_TYPES)[number],
  );

  if (!hasAcceptedMime && !hasAcceptedExtension(file.name)) {
    return TEXT.errors.unsupported;
  }

  return null;
};
