"use client";

/**
 * ComfyButton
 * ─────────────────────────────────────────────────────────────────────────────
 * The primary interactive element for Innerlight.
 *
 * Design decisions:
 *   • Fully rounded edges (rounded-comfy = 1.25rem) for a soft, non-sharp feel
 *   • Subtle scale-down on press instead of color flash — gentler sensory signal
 *   • Generous padding (48px min-height) — WCAG 2.5.5 pointer target
 *   • Animated hover: slight lift + soft shadow deepening
 *   • Disabled state is desaturated, not red or harsh
 *   • 3 variants: primary (aura accent), ghost (outline), soft (filled pastel)
 *   • Loading state with a gentle pulsing dot indicator (no spinner)
 */

import { cn } from "@/lib/utils";
import type { AuraState } from "@/types";
import { AURA_VISUAL } from "@/lib/aura-config";

type Variant = "primary" | "ghost" | "soft";
type Size    = "sm" | "md" | "lg";

interface ComfyButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:   Variant;
  size?:      Size;
  aura?:      AuraState;   // Tints the button to the current Aura state
  loading?:   boolean;
  fullWidth?: boolean;
  children:   React.ReactNode;
}

const SIZE_CLASSES: Record<Size, string> = {
  sm: "px-4  py-2   text-sm  min-h-[44px]",
  md: "px-6  py-3   text-base min-h-[48px]",
  lg: "px-8  py-4   text-lg  min-h-[56px]",
};

export function ComfyButton({
  variant   = "primary",
  size      = "md",
  aura      = "neutral",
  loading   = false,
  fullWidth = false,
  children,
  className,
  disabled,
  ...props
}: ComfyButtonProps) {
  const visual = AURA_VISUAL[aura];
  const isDisabled = disabled || loading;

  // Base classes — always applied
  const base = cn(
    "inline-flex items-center justify-center gap-2",
    "rounded-comfy font-medium",
    "select-none cursor-pointer",
    "transition-all duration-150 ease-out",
    // Hover: subtle lift
    "hover:-translate-y-0.5 hover:shadow-md",
    // Active: soft press feedback
    "active:translate-y-0 active:scale-[0.97] active:shadow-sm",
    // Focus: visible ring using current text color
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2",
    // Disabled
    isDisabled && "opacity-50 cursor-not-allowed pointer-events-none",
    // Full width
    fullWidth && "w-full",
    SIZE_CLASSES[size],
  );

  // Variant-specific styles (computed from aura state)
  let variantStyle: React.CSSProperties = {};
  let variantClass = "";

  if (variant === "primary") {
    variantStyle = {
      background: visual.orbColor,
      color: "#fff",
      boxShadow: `0 2px 8px 0 ${visual.orbColor}55`,
    };
    variantClass = "shadow-sm";
  } else if (variant === "soft") {
    variantStyle = {
      background: visual.gradientFrom,
      color: visual.textAccent,
      border: `1.5px solid ${visual.orbColor}44`,
    };
  } else if (variant === "ghost") {
    variantStyle = {
      background: "transparent",
      color: visual.textAccent,
      border: `1.5px solid ${visual.orbColor}`,
    };
  }

  return (
    <button
      disabled={isDisabled}
      aria-disabled={isDisabled}
      aria-busy={loading}
      style={variantStyle}
      className={cn(base, variantClass, className)}
      {...props}
    >
      {loading ? (
        <LoadingDots />
      ) : (
        children
      )}
    </button>
  );
}

// A gentle 3-dot loading indicator — no harsh spinner
function LoadingDots() {
  return (
    <span className="flex items-center gap-1" aria-label="Loading…" role="status">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-current"
          style={{
            animation: `breathe 1.2s ease-in-out ${i * 0.2}s infinite`,
            opacity: 0.7,
          }}
        />
      ))}
    </span>
  );
}
