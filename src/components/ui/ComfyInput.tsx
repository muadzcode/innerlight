"use client";

import { cn } from "@/lib/utils";
import { forwardRef } from "react";

interface ComfyInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
}

export const ComfyInput = forwardRef<HTMLInputElement, ComfyInputProps>(
  ({ label, hint, error, className, id, ...props }, ref) => {
    const inputId = id ?? label?.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        {label && (
          <label
            htmlFor={inputId}
            className="text-sm font-medium"
            style={{ color: "var(--color-text, #2d2840)" }}
          >
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={cn(
            "w-full rounded-comfy px-4 py-3 text-sm",
            "bg-white/70 backdrop-blur-sm",
            "border border-white/60",
            "placeholder:text-slate-400",
            "transition-shadow duration-150",
            "focus:outline-none focus:ring-2 focus:ring-offset-1",
            "focus:ring-violet-300",
            error && "ring-2 ring-amber-400",
            "min-h-[48px]",
            className
          )}
          aria-describedby={
            error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined
          }
          aria-invalid={!!error}
          {...props}
        />
        {hint && !error && (
          <p id={`${inputId}-hint`} className="text-xs text-slate-400">
            {hint}
          </p>
        )}
        {error && (
          <p
            id={`${inputId}-error`}
            role="alert"
            className="text-xs text-amber-600"
          >
            {error}
          </p>
        )}
      </div>
    );
  }
);
ComfyInput.displayName = "ComfyInput";
