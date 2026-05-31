import { cn } from "@/lib/utils";

interface ComfyCardProps {
  children: React.ReactNode;
  className?: string;
  padding?: "sm" | "md" | "lg";
}

const PADDING = { sm: "p-4", md: "p-5", lg: "p-7" };

export function ComfyCard({
  children,
  className,
  padding = "md",
}: ComfyCardProps) {
  return (
    <div
      className={cn(
        "comfy-card shadow-sm animate-fade-up",
        PADDING[padding],
        className
      )}
    >
      {children}
    </div>
  );
}
