"use client";

import { SessionProvider } from "next-auth/react";
import { withBasePath } from "@/config/base-path";
import { I18nProvider } from "@/i18n/client";
import type { Locale } from "@/config/site";

export function Providers({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: React.ReactNode;
}) {
  return (
    <SessionProvider basePath={withBasePath("/api/auth")}>
      <I18nProvider initialLocale={initialLocale}>{children}</I18nProvider>
    </SessionProvider>
  );
}
