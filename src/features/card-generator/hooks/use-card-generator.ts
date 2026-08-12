"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { renderCard } from "@/features/card-generator/adapters/canvas-renderer";
import { decodePhoto } from "@/features/card-generator/adapters/image-decoder";
import { publishCard } from "@/features/card-generator/adapters/share-publisher";
import { requestBuilderTitle } from "@/features/card-generator/adapters/title-generator";
import { buildXIntentUrl } from "@/features/card-generator/core/share-intent";
import { calculatePositionedCrop } from "@/features/card-generator/core/crop";
import {
  DEFAULT_BUILDER_FIELDS,
  DEFAULT_BUILDER_ORIENTATION,
  DEFAULT_CARD_THEME,
  DEFAULT_CROP_POSITION,
  DOWNLOAD_FILE_NAMES,
  PREVIEW_RENDER_SCALE,
  AUTO_TITLE_GENERATION_DELAY_MS,
  ZOOM_LIMITS,
  createBuilderId,
} from "@/utils/constants";
import { getBasicTemplate, getBuilderTemplate } from "@/utils/templates";
import { TEXT } from "@/utils/texts";
import type {
  BuilderFields,
  BuilderOrientation,
  CardFormat,
  CardTheme,
  CropPixels,
  CropPosition,
  DecodedPhoto,
  GeneratorStatus,
} from "@/utils/types";
import { isBuilderFieldsValid, validatePhotoFile } from "@/utils/validation";

const createPngBlob = (canvas: HTMLCanvasElement) =>
  new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
        return;
      }
      reject(new Error(TEXT.errors.download));
    }, "image/png");
  });

export const useCardGenerator = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const photoRef = useRef<DecodedPhoto | null>(null);
  const uploadRequestRef = useRef(0);
  const previewRequestRef = useRef(0);
  const titleRequestRef = useRef(0);
  const autoTitleSignatureRef = useRef("");
  const [format, setFormatState] = useState<CardFormat>("basic");
  const [builderOrientation, setBuilderOrientationState] =
    useState<BuilderOrientation>(DEFAULT_BUILDER_ORIENTATION);
  const [cardTheme, setCardThemeState] =
    useState<CardTheme>(DEFAULT_CARD_THEME);
  const [photo, setPhoto] = useState<DecodedPhoto | null>(null);
  const [crop, setCropState] = useState<CropPosition>(DEFAULT_CROP_POSITION);
  const [zoom, setZoomState] = useState<number>(ZOOM_LIMITS.min);
  const [builderFields, setBuilderFields] = useState<BuilderFields>(
    DEFAULT_BUILDER_FIELDS,
  );
  const [builderTitle, setBuilderTitle] = useState("");
  const [status, setStatus] = useState<GeneratorStatus>("idle");
  const [error, setError] = useState<string | null>(null);

  const template = useMemo(
    () =>
      format === "basic"
        ? getBasicTemplate(cardTheme)
        : getBuilderTemplate(cardTheme, builderOrientation),
    [builderOrientation, cardTheme, format],
  );
  const hasValidDetails =
    format === "basic" ||
    (isBuilderFieldsValid(builderFields) && Boolean(builderTitle));
  const canExport = Boolean(photo) && hasValidDetails;
  const cropPixels = useMemo<CropPixels | null>(() => {
    if (!photo) {
      return null;
    }

    return calculatePositionedCrop(
      photo.width,
      photo.height,
      template.photoSlot.width,
      template.photoSlot.height,
      zoom,
      crop,
    );
  }, [crop, photo, template.photoSlot.height, template.photoSlot.width, zoom]);

  useEffect(() => {
    photoRef.current = photo;
  }, [photo]);

  useEffect(
    () => () => {
      if (photoRef.current) {
        URL.revokeObjectURL(photoRef.current.objectUrl);
      }
    },
    [],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    const requestId = previewRequestRef.current + 1;
    previewRequestRef.current = requestId;

    void renderCard({
      canvas,
      template,
      photo,
      cropPixels,
      builderFields,
      builderTitle,
      outputScale: PREVIEW_RENDER_SCALE,
    }).catch(() => {
      if (previewRequestRef.current === requestId) {
        setError(TEXT.errors.decode);
      }
    });
  }, [builderFields, builderTitle, cropPixels, photo, template]);

  const resetCrop = useCallback(() => {
    setCropState(DEFAULT_CROP_POSITION);
    setZoomState(ZOOM_LIMITS.min);
  }, []);

  const setFormat = useCallback(
    (nextFormat: CardFormat) => {
      if (nextFormat === "builder") {
        setBuilderFields((current) =>
          current.builderId
            ? current
            : { ...current, builderId: createBuilderId() },
        );
      }
      setFormatState(nextFormat);
      resetCrop();
      setError(null);
    },
    [resetCrop],
  );

  const setBuilderOrientation = useCallback(
    (nextOrientation: BuilderOrientation) => {
      setBuilderOrientationState(nextOrientation);
      resetCrop();
      setError(null);
    },
    [resetCrop],
  );

  const setCardTheme = useCallback((nextTheme: CardTheme) => {
    setCardThemeState(nextTheme);
    setError(null);
  }, []);

  const selectPhoto = useCallback(
    async (file: File) => {
      const validationError = validatePhotoFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }

      const requestId = uploadRequestRef.current + 1;
      uploadRequestRef.current = requestId;
      setStatus("decoding");
      setError(null);

      try {
        const decodedPhoto = await decodePhoto(file);
        if (uploadRequestRef.current !== requestId) {
          URL.revokeObjectURL(decodedPhoto.objectUrl);
          return;
        }

        setPhoto((currentPhoto) => {
          if (currentPhoto) {
            URL.revokeObjectURL(currentPhoto.objectUrl);
          }
          return decodedPhoto;
        });
        resetCrop();
        setStatus("ready");
      } catch (cause) {
        if (uploadRequestRef.current === requestId) {
          setError(cause instanceof Error ? cause.message : TEXT.errors.decode);
          setStatus(photoRef.current ? "ready" : "idle");
        }
      }
    },
    [resetCrop],
  );

  const setCrop = useCallback((nextCrop: CropPosition) => {
    setCropState(nextCrop);
  }, []);

  const setZoom = useCallback((nextZoom: number) => {
    setZoomState(
      Math.min(Math.max(nextZoom, ZOOM_LIMITS.min), ZOOM_LIMITS.max),
    );
  }, []);

  const updateBuilderField = useCallback(
    <Key extends keyof BuilderFields>(key: Key, value: BuilderFields[Key]) => {
      setBuilderFields((current) => ({ ...current, [key]: value }));
      if (key === "name" || key === "role" || key === "stack") {
        titleRequestRef.current += 1;
        setBuilderTitle("");
        setStatus((current) =>
          current === "generating-title"
            ? photoRef.current
              ? "ready"
              : "idle"
            : current,
        );
      }
      setError(null);
    },
    [],
  );

  const generateBuilderTitle = useCallback(
    async (previousTitle?: string) => {
      const input = {
        name: builderFields.name.trim(),
        role: builderFields.role.trim(),
        stack: builderFields.stack.trim(),
        previousTitle: previousTitle?.trim() || undefined,
      };
      if (!input.name || !input.role || !input.stack) {
        setError(TEXT.errors.requiredTitleFields);
        return;
      }

      const requestId = titleRequestRef.current + 1;
      titleRequestRef.current = requestId;
      setStatus("generating-title");
      if (!previousTitle) {
        setBuilderTitle("");
      }
      setError(null);

      try {
        const title = await requestBuilderTitle(input);
        if (titleRequestRef.current === requestId) {
          setBuilderTitle(title);
        }
      } catch (cause) {
        if (titleRequestRef.current === requestId) {
          setError(
            cause instanceof Error
              ? cause.message
              : TEXT.errors.titleGeneration,
          );
        }
      } finally {
        if (titleRequestRef.current === requestId) {
          setStatus(photoRef.current ? "ready" : "idle");
        }
      }
    },
    [builderFields.name, builderFields.role, builderFields.stack],
  );

  useEffect(() => {
    const signature = [
      builderFields.name.trim(),
      builderFields.role.trim(),
      builderFields.stack.trim(),
    ].join("|");
    const isComplete = Boolean(
      builderFields.name.trim() &&
      builderFields.role.trim() &&
      builderFields.stack.trim(),
    );

    if (
      !isComplete ||
      builderTitle ||
      status === "generating-title" ||
      autoTitleSignatureRef.current === signature
    ) {
      return;
    }

    const timeout = window.setTimeout(() => {
      autoTitleSignatureRef.current = signature;
      void generateBuilderTitle();
    }, AUTO_TITLE_GENERATION_DELAY_MS);

    return () => window.clearTimeout(timeout);
  }, [
    builderFields.name,
    builderFields.role,
    builderFields.stack,
    builderTitle,
    generateBuilderTitle,
    status,
  ]);

  const renderExportCanvas = useCallback(async () => {
    const exportCanvas = document.createElement("canvas");
    await renderCard({
      canvas: exportCanvas,
      template,
      photo,
      cropPixels,
      builderFields,
      builderTitle,
    });
    return exportCanvas;
  }, [builderFields, builderTitle, cropPixels, photo, template]);

  const validateExport = useCallback(() => {
    if (!photo) {
      return false;
    }
    if (
      format === "builder" &&
      (!isBuilderFieldsValid(builderFields) || !builderTitle)
    ) {
      setError(TEXT.errors.requiredBuilderFields);
      return false;
    }
    return true;
  }, [builderFields, builderTitle, format, photo]);

  const download = useCallback(async () => {
    if (!validateExport()) {
      return;
    }

    setStatus("exporting");
    setError(null);

    try {
      const exportCanvas = await renderExportCanvas();
      const blob = await createPngBlob(exportCanvas);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = DOWNLOAD_FILE_NAMES[format];
      anchor.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
    } catch {
      setError(TEXT.errors.download);
    } finally {
      setStatus("ready");
    }
  }, [format, renderExportCanvas, validateExport]);

  const shareOnX = useCallback(async () => {
    if (!validateExport()) {
      return;
    }

    const shareWindow = window.open("about:blank", "_blank");
    if (shareWindow) {
      shareWindow.opener = null;
      shareWindow.document.title = TEXT.actions.publishing;
    }

    setStatus("publishing");
    setError(null);

    try {
      const exportCanvas = await renderExportCanvas();
      const publishedCard = await publishCard(exportCanvas, format);
      const intentUrl = buildXIntentUrl({
        caption: TEXT.share.caption,
        shareUrl: publishedCard.shareUrl,
      });

      if (shareWindow) {
        shareWindow.location.href = intentUrl;
      } else {
        window.location.href = intentUrl;
      }
    } catch (cause) {
      shareWindow?.close();
      setError(cause instanceof Error ? cause.message : TEXT.errors.publish);
    } finally {
      setStatus("ready");
    }
  }, [format, renderExportCanvas, validateExport]);

  return {
    builderFields,
    builderOrientation,
    cardTheme,
    builderTitle,
    generateBuilderTitle,
    canExport,
    canvasRef,
    crop,
    download,
    error,
    format,
    hasPhoto: Boolean(photo),
    photoName: photo?.name ?? null,
    resetCrop,
    selectPhoto,
    setCrop,
    setBuilderOrientation,
    setCardTheme,
    setFormat,
    setZoom,
    shareOnX,
    status,
    template,
    updateBuilderField,
    zoom,
  };
};
