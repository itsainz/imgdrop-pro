import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { getT } from "@/i18n/server";
import { LocaleProvider } from "@/i18n/client";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export async function generateMetadata(): Promise<Metadata> {
  const { t, locale } = await getT();
  return {
  metadataBase: new URL("https://imgdrop-pro.vercel.app"),
  title: {
    default: t("meta.title"),
    template: "%s | ImgDrop Pro",
  },
  description:
    t("meta.description"),
  keywords: t("meta.keywords").split("|"),
  authors: [{ name: "ImgDrop Pro" }],
  creator: "ImgDrop Pro",
  publisher: "ImgDrop Pro",
  applicationName: "ImgDrop Pro",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  openGraph: {
    type: "website",
    locale: locale === "en" ? "en_US" : "pt_BR",
    url: "https://imgdrop-pro.vercel.app",
    siteName: "ImgDrop Pro",
    title: t("meta.title"),
    description:
      t("meta.ogDescription"),
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: t("meta.title"),
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: t("meta.title"),
    description:
      t("meta.ogDescription"),
    images: ["/og-image.png"],
  },
  verification: {
    google: "aba5c6d8d6e30aad",
  },
};
}

const buildJsonLd = (locale: string, description: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": "https://imgdrop-pro.vercel.app/#website",
      "url": "https://imgdrop-pro.vercel.app",
      "name": "ImgDrop Pro",
      "alternateName": ["ImgDrop", "ImgDropPro"],
      "description": description,
      "inLanguage": locale === "en" ? "en" : "pt-BR",
    },
    {
      "@type": "WebApplication",
      "@id": "https://imgdrop-pro.vercel.app/#webapp",
      "url": "https://imgdrop-pro.vercel.app",
      "name": "ImgDrop Pro",
      "applicationCategory": "MultimediaApplication",
      "operatingSystem": "All",
      "offers": {
        "@type": "Offer",
        "price": "0",
        "priceCurrency": "BRL",
      },
    },
  ],
});

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { t, locale } = await getT();
  const jsonLd = buildJsonLd(locale, t("meta.jsonLdDescription"));
  return (
    <html lang={locale === "en" ? "en" : "pt-BR"} className="dark">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body
        className={`${jakarta.variable} ${jetbrains.variable} font-sans bg-dark-bg text-dark-text antialiased min-h-screen`}
      >
        <LocaleProvider locale={locale}>{children}</LocaleProvider>
      </body>
    </html>
  );
}
