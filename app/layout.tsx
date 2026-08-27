import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { StoreShell } from "@/components/store/store-shell";

const geist = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://creestal.com";

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "creestal®",
  url: SITE_URL,
  logo: `${SITE_URL}/logo/levelsevin-dark.png`,
  description:
    "creestal® is a sugar-free vitamin water brand with 6 bold, refreshing flavors — packed with real vitamins and electrolytes.",
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "creestal®",
  url: SITE_URL,
  dateModified: new Date().toISOString(),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "creestal® — Vitamin Water. Zero Sugar. 6 Bold Flavors.",
    template: "%s · creestal®",
  },
  description:
    "Six bold, refreshing vitamin water flavors — zero sugar, packed with real vitamins and electrolytes. Tastes incredible. Zero compromise.",
  openGraph: {
    siteName: "creestal®",
    type: "website",
    locale: "en_US",
    title: "creestal® — Vitamin Water. Zero Sugar. 6 Bold Flavors.",
    description:
      "Six bold, refreshing vitamin water flavors — zero sugar, packed with real vitamins and electrolytes. Tastes incredible. Zero compromise.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "creestal® — sugar-free vitamin water",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "creestal® — Vitamin Water. Zero Sugar. 6 Bold Flavors.",
    description:
      "Six bold, refreshing vitamin water flavors — zero sugar, packed with real vitamins and electrolytes.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geist.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteSchema) }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <StoreShell>{children}</StoreShell>
      </body>
    </html>
  );
}
