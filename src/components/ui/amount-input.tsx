"use client";

import * as React from "react";
import { Input } from "./primitives";

interface AmountInputProps {
  value: number;
  onChange: (value: number) => void;
  placeholder?: string;
  min?: number;
  disabled?: boolean;
  className?: string;
  id?: string;
  name?: string;
}

export function AmountInput({
  value,
  onChange,
  placeholder = "0",
  min = 0,
  disabled,
  className,
  id,
  name,
}: AmountInputProps) {
  const formatted = value ? new Intl.NumberFormat("en-US").format(value) : "";

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const digits = e.target.value.replace(/[^0-9]/g, "");
    const next = digits ? parseInt(digits, 10) : 0;
    onChange(Math.max(min, next));
  };

  return (
    <div className="relative">
      <Input
        id={id}
        name={name}
        type="text"
        inputMode="numeric"
        value={formatted}
        onChange={handleChange}
        placeholder={placeholder}
        disabled={disabled}
        className={`pr-12 text-right font-medium tabular-nums ${className ?? ""}`}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">
        ກີບ
      </span>
    </div>
  );
}
