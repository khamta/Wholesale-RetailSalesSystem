import { Store } from "lucide-react";

export function BrandLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--brand-primary)] text-white shadow-sm">
        <Store className="h-5 w-5" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span className="text-sm font-bold tracking-tight text-slate-900">
            ສຸກສະໄໝ
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            Souksamai Store
          </span>
        </div>
      )}
    </div>
  );
}
