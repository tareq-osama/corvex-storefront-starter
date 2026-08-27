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
const OG_IMAGE = `${CORVEX_URL}/v/vault-uploads/1787851258917-hd3eqe.jpg`;

const orgSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "LEVELSEVIN",
  url: SITE_URL,
  logo: `${SITE_URL}/logo/levelsevin-dark.png`,
  description:
    "LEVELSEVIN — دار أزياء متخصصة في فساتين السهرة الفاخرة، مجموعة بالرين من التصاميم الطويلة والقصيرة بلمسات ذهبية وفضية وسوداء.",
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

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "LEVELSEVIN — فساتين السهرة | مجموعة بالرين",
    template: "%s · LEVELSEVIN",
  },
  description:
    "دار أزياء متخصصة في فساتين السهرة الفاخرة. اكتشفي مجموعة بالرين — تصاميم طويلة وقصيرة بلمسات ذهبية وفضية وسوداء، لإطلالة استثنائية في كل مناسبة.",
  openGraph: {
    siteName: "LEVELSEVIN",
    type: "website",
    locale: "ar_AR",
    title: "LEVELSEVIN — فساتين السهرة | مجموعة بالرين",
    description:
      "دار أزياء متخصصة في فساتين السهرة الفاخرة. اكتشفي مجموعة بالرين — تصاميم طويلة وقصيرة بلمسات ذهبية وفضية وسوداء.",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "LEVELSEVIN — فساتين السهرة",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "LEVELSEVIN — فساتين السهرة | مجموعة بالرين",
    description: "دار أزياء متخصصة في فساتين السهرة الفاخرة.",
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
