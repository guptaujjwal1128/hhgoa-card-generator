import "server-only";

import { Storage } from "@google-cloud/storage";
import { CARD_OBJECT_PREFIX, SHARE_CACHE_CONTROL } from "@/utils/constants";

const getBucketName = () => process.env.GCP_CARD_BUCKET?.trim();

const getCredentials = () => {
  const clientEmail = process.env.GOOGLE_CLOUD_CLIENT_EMAIL?.trim();
  const privateKey = process.env.GOOGLE_CLOUD_PRIVATE_KEY?.replaceAll(
    "\\n",
    "\n",
  ).trim();

  if (!clientEmail || !privateKey) {
    return undefined;
  }

  return {
    client_email: clientEmail,
    private_key: privateKey,
  };
};

const createStorage = () =>
  new Storage({
    projectId: process.env.GOOGLE_CLOUD_PROJECT?.trim() || undefined,
    credentials: getCredentials(),
  });

export const getPublicCardUrl = (id: string) => {
  const configuredBaseUrl = process.env.GCP_CARD_PUBLIC_BASE_URL?.trim();
  if (configuredBaseUrl) {
    return `${configuredBaseUrl.replace(/\/$/, "")}/${CARD_OBJECT_PREFIX}/${id}.jpg`;
  }

  const bucketName = getBucketName();
  if (!bucketName) {
    return null;
  }

  return `https://storage.googleapis.com/${bucketName}/${CARD_OBJECT_PREFIX}/${id}.jpg`;
};

export const uploadPublishedCard = async (id: string, image: Buffer) => {
  const bucketName = getBucketName();
  if (!bucketName) {
    throw new Error("GCP_CARD_BUCKET is not configured.");
  }

  const objectName = `${CARD_OBJECT_PREFIX}/${id}.jpg`;
  await createStorage()
    .bucket(bucketName)
    .file(objectName)
    .save(image, {
      resumable: false,
      contentType: "image/jpeg",
      metadata: {
        cacheControl: SHARE_CACHE_CONTROL,
      },
      validation: "crc32c",
    });
};
