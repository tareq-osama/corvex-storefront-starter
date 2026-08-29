import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { StoreShell } from "@/components/store/store-shell";
import { getWorkspaceInfo } from "@/lib/corvex/workspace";
import { toProxiedImageSrc } from "@/lib/image";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

// RTL locales this template knows how to mirror. Set NEXT_PUBLIC_LOCALE to
// one of these (or leave unset for the "en" / ltr default) to reuse this
// template for a right-to-left storefront without touching component code —
// nav/spacing throughout already use logical properties (ps/pe, start/end).
const RTL_LOCALES = new Set(["ar", "he", "fa", "ur"]);
const LOCALE = process.env.NEXT_PUBLIC_LOCALE || "en";
const DIR = RTL_LOCALES.has(LOCALE) ? "rtl" : "ltr";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
}

export async function generateMetadata(): Promise<Metadata> {
  const workspace = await getWorkspaceInfo();
  const title = workspace.name;
  const description = `Shop ${workspace.name}.`;
  const ogImage = toProxiedImageSrc(workspace.logo_url);

  return {
    metadataBase: new URL(SITE_URL),
    title: {
      default: title,
      template: `%s · ${workspace.name}`,
    },
    description,
    openGraph: {
      siteName: workspace.name,
      type: "website",
      locale: LOCALE,
      title,
      description,
      images: ogImage ? [{ url: ogImage, width: 1200, height: 675, alt: workspace.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true },
    },
    icons: workspace.favicon_url ? { icon: toProxiedImageSrc(workspace.favicon_url) ?? undefined } : undefined,
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const workspace = await getWorkspaceInfo();

  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: workspace.name,
    url: workspace.website || SITE_URL,
  };
  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: workspace.name,
    url: SITE_URL,
    dateModified: new Date().toISOString(),
  };

  return (
    <html
      lang={LOCALE}
      dir={DIR}
      className={`${inter.variable} h-full antialiased`}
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
        <StoreShell workspace={workspace}>{children}</StoreShell>
      </body>
    </html>
  );
}
