import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { getServerLocale } from "@/i18n/server";
import { Providers } from "@/components/providers";
import "./globals.css";

export const metadata: Metadata = {
  applicationName: siteConfig.name.lo,
  title: siteConfig.title.lo,
  description: siteConfig.title.en,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: siteConfig.brandColor,
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = await getServerLocale();

  return (
    <html lang={locale}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Lao:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased">
        <Providers initialLocale={locale}>{children}</Providers>
      </body>
    </html>
  );
}
