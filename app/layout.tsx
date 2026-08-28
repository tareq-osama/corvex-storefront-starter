import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { StoreShell } from "@/components/store/store-shell";

const ibmPlexSansArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-sans",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://levelsevin.com";
const CORVEX_URL = (process.env.NEXT_PUBLIC_CORVEX_API_URL ?? "").replace(/\/$/, "");
const OG_IMAGE = `${CORVEX_URL}/v/vault-uploads/1787873878089-oeq4yp.jpg`;

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "LEVELSEVIN",
  url: SITE_URL,
  logo: `${SITE_URL}/logo/levelsevin-dark.png`,
  description:
    "LEVELSEVIN — دار أزياء تركية في إسطنبول متخصصة في فساتين السهرة الفاخرة، بتفاصيل مطرزة يدويًا وألوان ذهبية وفضية وسوداء.",
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "LEVELSEVIN",
  url: SITE_URL,
  dateModified: new Date().toISOString(),
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

const DEFAULT_TITLE = "LEVELSEVIN — فساتين سهرة فاخرة";
const DEFAULT_DESCRIPTION =
  "LEVELSEVIN دار أزياء تركية متخصصة في فساتين السهرة الفاخرة — تصاميم طويلة وقصيرة بتطريز يدوي وبلمسات ذهبية وفضية وسوداء، لإطلالة استثنائية في كل مناسبة.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: "%s · LEVELSEVIN",
  },
  description: DEFAULT_DESCRIPTION,
  openGraph: {
    siteName: "LEVELSEVIN",
    type: "website",
    locale: "ar_AR",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 675,
        alt: "LEVELSEVIN — فساتين سهرة فاخرة",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [OG_IMAGE],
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
      lang="ar"
      dir="rtl"
      className={`${ibmPlexSansArabic.variable} h-full antialiased`}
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
