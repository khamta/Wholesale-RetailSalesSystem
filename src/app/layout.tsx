import type { Metadata } from "next";
import { siteConfig } from "@/config/site";
import { getServerLocale } from "@/i18n/server";
import { I18nProvider } from "@/i18n/client";
import "./globals.css";

export const metadata: Metadata = {
  title: siteConfig.title.lo,
  description: siteConfig.title.en,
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
        <I18nProvider initialLocale={locale}>{children}</I18nProvider>
      </body>
    </html>
  );
}
