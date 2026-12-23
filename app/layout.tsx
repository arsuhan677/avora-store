import { Providers } from "@/components/Providers";
import { Layout } from "@/components/shared/Layout";
import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: "variable",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://www.avorabd.store";

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#faf8f7" },
    { media: "(prefers-color-scheme: dark)", color: "#2f2b2b" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  colorScheme: "light dark",
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    template: "%s avora storeech",
    default: "avrabdstore | avrabdstore store",
  },
  description:
    "avrabdstore",
  keywords: [
    "avora-clothin-store-website",
    "avora-clothin-store-website",
    "avora",
    "avorabd",
    "avorabdshop",
  ],
  authors: [{ name: "avora-clothin-store-website", url: siteUrl }],
  creator: "clothing-shop",
  publisher: "clothing-shop",
  applicationName: "avorabd-website",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  category: "clothing-website",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
    },
  },
  openGraph: {
    title: "avora-website, clothing",
    description:
      "avorabd-website",
    url: siteUrl,
    siteName: "aavorabd-website",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "avorabd-website - Authentic Gear & Clothing",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "avora-website",
    description:
      "avorabd-website.",
    creator: "@avorabd",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/icon.png", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  },
  verification: {
    google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || "",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const jsonLdStore = {
    "@context": "https://schema.org",
    "@type": "ClothGoodsStore",
    "name": "avora-online-shop",
    "alternateName": ["Avora", "Avorabd E-Com"],
    "url": siteUrl,
    "logo": `${siteUrl}/logo.png`,
    "description":
      "avora authentic.",
    "priceRange": "৳",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "BD",
    },
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Avora Online Clothings",
    "url": siteUrl,
    "potentialAction": {
      "@type": "SearchAction",
      "target": `${siteUrl}/shop?search={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <html
      lang="en"
      dir="ltr"
      className={`${dmSans.variable} ${dmSans.className} h-full antialiased`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdStore) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebSite) }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Providers>
          <Layout>{children}</Layout>
        </Providers>
      </body>
    </html>
  );
}
