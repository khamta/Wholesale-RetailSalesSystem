"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { ActionResult } from "@/lib/action";

export function useOptimisticList<T extends { id: string }>(initialItems: T[]) {
  const router = useRouter();
  const [items, setItems] = useState<T[]>(initialItems);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  // Sync when server props refresh
  const syncItems = (next: T[]) => setItems(next);

  async function mutate<TResult>(
    optimisticUpdate: (prev: T[]) => T[],
    action: () => Promise<ActionResult<TResult>>,
    onSuccess?: (data: TResult) => void
  ): Promise<boolean> {
    setError(null);
    const snapshot = items;
    setItems(optimisticUpdate);

    const res = await action();
    if (!res.ok) {
      setItems(snapshot);
      setError(res.error);
      return false;
    }

    onSuccess?.(res.data);
    startTransition(() => {
      router.refresh();
    });
    return true;
  }

  return {
    items,
    setItems: syncItems,
    isPending,
    error,
    setError,
    mutate,
  };
}
