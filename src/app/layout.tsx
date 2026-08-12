import type { Metadata, Viewport } from "next";
import { Imbue, Victor_Mono } from "next/font/google";
import type { CSSProperties } from "react";
import "./globals.css";
import { TEXT } from "@/utils/texts";
import { THEME } from "@/utils/theme";

const displayFont = Imbue({
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const bodyFont = Victor_Mono({
  subsets: ["latin"],
  variable: "--font-body",
  display: "swap",
});

const metadataBase = new URL(
  process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
);

export const metadata: Metadata = {
  metadataBase,
  title: TEXT.metadata.title,
  description: TEXT.metadata.description,
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
  },
  openGraph: {
    title: TEXT.metadata.title,
    description: TEXT.metadata.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: TEXT.metadata.title,
    description: TEXT.metadata.description,
  },
};

export const viewport: Viewport = {
  themeColor: THEME.colors.green,
};

const themeVariables = {
  "--green": THEME.colors.green,
  "--yellow": THEME.colors.yellow,
  "--yellow-warm": THEME.colors.yellowWarm,
  "--yellow-muted": THEME.colors.yellowMuted,
  "--pink": THEME.colors.pink,
  "--cream": THEME.colors.cream,
  "--white": THEME.colors.white,
  "--black": THEME.colors.black,
  "--destructive": THEME.colors.destructive,
  "--radius-sm": THEME.radius.small,
  "--radius-md": THEME.radius.medium,
  "--radius": THEME.radius.default,
  "--radius-pill": THEME.radius.pill,
  "--shadow-cta": THEME.shadow.ctaGlow,
  "--shadow-floating": THEME.shadow.floating,
  "--shadow-offset-md": THEME.shadow.offsetMedium,
  "--shadow-offset-lg": THEME.shadow.offsetLarge,
  "--motion-duration": THEME.motion.duration,
  "--motion-easing": THEME.motion.easing,
} as CSSProperties;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${displayFont.variable} ${bodyFont.variable}`}>
      <body style={themeVariables}>{children}</body>
    </html>
  );
}
