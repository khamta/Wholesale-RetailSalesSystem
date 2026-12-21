"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut } from "next-auth/react";
import type { Role } from "@prisma/client";
import {
  LayoutDashboard,
  Users,
  UserCheck,
  Tags,
  Package,
  Truck,
  ShoppingCart,
  CreditCard,
  ClipboardList,
  PackagePlus,
  FileBarChart,
  TrendingUp,
  TrendingDown,
  Receipt,
  UserCog,
  ShieldCheck,
  LogOut,
  Globe,
} from "lucide-react";
import { BrandLogo } from "@/config/brand";
import { navGroups, type NavItem } from "@/config/nav";
import { siteConfig, type Locale } from "@/config/site";
import { useI18n } from "@/i18n/client";
import { Badge, Button } from "@/components/ui/primitives";

const iconMap: Record<NavItem["icon"], React.ComponentType<{ className?: string }>> = {
  LayoutDashboard,
  Users,
  UserCheck,
  Tags,
  Package,
  Truck,
  ShoppingCart,
  CreditCard,
  ClipboardList,
  PackagePlus,
  FileBarChart,
  TrendingUp,
  TrendingDown,
  Receipt,
  UserCog,
  ShieldCheck,
};

const localeLabels: Record<Locale, string> = {
  lo: "ລາວ",
  th: "ไทย",
  en: "EN",
  zh: "中文",
};

interface AppShellProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
  };
  children: React.ReactNode;
}

export function AppShell({ user, children }: AppShellProps) {
  const pathname = usePathname();
  const { locale, setLocale, t } = useI18n();

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="no-print sticky top-0 flex h-screen w-64 shrink-0 flex-col border-r border-slate-200 bg-white">
        <div className="flex h-16 items-center border-b border-slate-200 px-4">
          <Link href="/" className="w-full">
            <BrandLogo />
          </Link>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {navGroups.map((group) => {
            const visibleItems = group.items.filter((item) => item.roles.includes(user.role));
            if (visibleItems.length === 0) return null;

            return (
              <div key={group.groupKey}>
                <p className="mb-1.5 px-2.5 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  {t(group.groupKey)}
                </p>
                <div className="space-y-0.5">
                  {visibleItems.map((item) => {
                    const Icon = iconMap[item.icon];
                    const active =
                      item.href === "/"
                        ? pathname === "/"
                        : pathname === item.href || pathname.startsWith(`${item.href}/`);

                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={`flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors ${
                          active
                            ? "bg-[var(--brand-primary-light)] text-[var(--brand-primary)] font-semibold"
                            : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        }`}
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span className="truncate">{t(item.key)}</span>
                      </Link>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-3">
          <div className="mb-2 flex items-center justify-between px-1">
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-slate-900">
                {user.name ?? user.email}
              </p>
              <Badge variant={user.role === "ADMIN" ? "info" : "default"} className="mt-0.5">
                {user.role === "ADMIN" ? t("auth.roleAdmin") : t("auth.roleUser")}
              </Badge>
            </div>
          </div>
          <Button
            variant="outline"
            size="sm"
            className="w-full justify-center"
            onClick={() => signOut({ callbackUrl: "/login" })}
          >
            <LogOut className="h-3.5 w-3.5" />
            {t("auth.signOut")}
          </Button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="no-print sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-6 backdrop-blur">
          <div className="min-w-0">
            <h2 className="truncate text-sm font-semibold text-slate-800">
              {t("app.name")}
            </h2>
            <p className="truncate text-xs text-slate-500">
              {siteConfig.store.addressLo} · {siteConfig.store.phone}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-slate-400" />
            <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
              {siteConfig.locales.map((loc) => (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setLocale(loc)}
                  className={`rounded-md px-2 py-1 text-xs font-medium transition-colors cursor-pointer ${
                    locale === loc
                      ? "bg-[var(--brand-primary)] text-white shadow-sm"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {localeLabels[loc]}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
