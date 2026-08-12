import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getPublicCardUrl } from "@/features/card-generator/adapters/google-cloud-storage";
import { getSharedCardDimensions } from "@/features/card-generator/core/share-card";
import { TEXT } from "@/utils/texts";
import { shareIdSchema } from "@/utils/validation";

type SharePageProps = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({
  params,
}: SharePageProps): Promise<Metadata> {
  const { id } = await params;
  if (!shareIdSchema.safeParse(id).success) {
    return { title: TEXT.sharePage.unavailable };
  }

  const imageUrl = getPublicCardUrl(id);
  if (!imageUrl) {
    return {
      title: TEXT.sharePage.title,
      description: TEXT.sharePage.description,
    };
  }

  const dimensions = getSharedCardDimensions(id);
  const image = {
    url: imageUrl,
    ...dimensions,
    alt: TEXT.sharePage.description,
  };

  return {
    title: TEXT.sharePage.title,
    description: TEXT.sharePage.description,
    openGraph: {
      title: TEXT.sharePage.title,
      description: TEXT.sharePage.description,
      type: "website",
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: TEXT.sharePage.title,
      description: TEXT.sharePage.description,
      images: [imageUrl],
    },
  };
}

export default async function SharePage({ params }: SharePageProps) {
  const { id } = await params;
  if (!shareIdSchema.safeParse(id).success) {
    notFound();
  }

  const imageUrl = getPublicCardUrl(id);
  if (!imageUrl) {
    notFound();
  }

  return (
    <main className="share-page">
      <section className="share-card">
        <div className="share-card__copy">
          <p className="eyebrow">{TEXT.sharePage.eyebrow}</p>
          <h1>{TEXT.sharePage.heading}</h1>
          <p>{TEXT.sharePage.body}</p>
          <div className="share-card__actions">
            <a href={imageUrl} download>
              {TEXT.sharePage.download}
            </a>
            <Link href="/">{TEXT.sharePage.create}</Link>
          </div>
        </div>
        {/* This URL is served from the dedicated public generated-card bucket. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageUrl} alt={TEXT.sharePage.description} />
      </section>
    </main>
  );
}
