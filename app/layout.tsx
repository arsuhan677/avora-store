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

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://ashmatech.vercel.app";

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
    template: "%s | ashmatech",
    default: "ashmatech-restaurant-website | PremRestaurant ries",
  },
  description:
    "Ashmatech-restaurant-website",
  keywords: [
    "ashmatech-restaurant-website",
    "ashmatech-restaurant-website",
    "ashmatech",
    "coffeshop",
    "coffeshop",
  ],
  authors: [{ name: "ashmatech-restaurant-website", url: siteUrl }],
  creator: "coffeshop",
  publisher: "Suyeb Online Sports",
  applicationName: "ashmatech-restaurant-website",
  generator: "Next.js",
  referrer: "origin-when-cross-origin",
  category: "ashmatech-restaurant-website",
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
    title: "ashmatech-restaurant-website, coffeshop",
    description:
      "ashmatech-restaurant-website",
    url: siteUrl,
    siteName: "ashmatech-restaurant-website",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "ashmatech-restaurant-website - Authentic Sports Gear & Clothing",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "ashmatech-restaurant-website",
    description:
      "ashmatech-restaurant-website.",
    creator: "@suyebsports",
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
    "@type": "SportsGoodsStore",
    "name": "Suyeb Online Sports",
    "alternateName": ["Suyeb Sports", "Suyeb E-Com"],
    "url": siteUrl,
    "logo": `${siteUrl}/logo.png`,
    "description":
      "Suyeb Online Sports is Bangladesh's premier online destination for authentic sports gear, team jerseys, cricket equipment, football accessories, and athletic wear.",
    "priceRange": "৳",
    "address": {
      "@type": "PostalAddress",
      "addressCountry": "BD",
    },
  };

  const jsonLdWebSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "name": "Suyeb Online Sports",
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
