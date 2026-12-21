import { siteConfig, type Locale } from "@/config/site";
import { commonDict } from "./modules/common";
import { masterDict } from "./modules/master";
import { transactionsDict } from "./modules/transactions";

const merged: Record<Locale, Record<string, string>> = {
  lo: { ...commonDict.lo, ...masterDict.lo, ...transactionsDict.lo },
  th: { ...commonDict.th, ...masterDict.th, ...transactionsDict.th },
  en: { ...commonDict.en, ...masterDict.en, ...transactionsDict.en },
  zh: { ...commonDict.zh, ...masterDict.zh, ...transactionsDict.zh },
};

export function isValidLocale(val: string | undefined): val is Locale {
  return !!val && (siteConfig.locales as readonly string[]).includes(val);
}

export function getDictionary(locale: Locale = siteConfig.defaultLocale): Record<string, string> {
  return merged[locale] ?? merged[siteConfig.defaultLocale];
}

export function translate(locale: Locale, key: string): string {
  return merged[locale]?.[key] ?? merged[siteConfig.defaultLocale]?.[key] ?? key;
}
