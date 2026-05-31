"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Heart, CheckSquare, Wind, Clock, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { AuraState } from "@/types";
import { AURA_VISUAL } from "@/lib/aura-config";

const NAV_ITEMS = [
  { href: "/dashboard", icon: Home,          label: "Aura"      },
  { href: "/checkin",   icon: Heart,         label: "Check in"  },
  { href: "/vent",      icon: Wind,          label: "Vent"      },
  { href: "/goals",     icon: CheckSquare,   label: "Goals"     },
  { href: "/history",   icon: Clock,         label: "History"   },
  { href: "/dialogue",  icon: MessageCircle, label: "Dialogue"  },
] as const;

interface NavBarProps {
  aura?: AuraState;
}

export function NavBar({ aura = "neutral" }: NavBarProps) {
  const pathname = usePathname();
  const visual   = AURA_VISUAL[aura];

  return (
    <nav
      aria-label="Main navigation"
      className="fixed bottom-0 left-0 right-0 z-50 pb-[env(safe-area-inset-bottom,0px)]"
      style={{
        background: `${visual.gradientFrom}ee`,
        backdropFilter: "blur(16px)",
        WebkitBackdropFilter: "blur(16px)",
        borderTop: "1px solid rgba(255,255,255,0.5)",
      }}
    >
      <ul className="mx-auto flex max-w-lg items-center justify-around px-1 py-1">
        {NAV_ITEMS.map(({ href, icon: Icon, label }) => {
          const active = pathname === href || pathname.startsWith(href + "/");
          return (
            <li key={href}>
              <Link
                href={href}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-2xl px-3 py-2 transition-all"
                )}
                style={{
                  color: active ? visual.textAccent : "#94a3b8",
                  fontWeight: active ? 600 : 400,
                }}
              >
                <Icon
                  size={22}
                  strokeWidth={active ? 2.5 : 1.8}
                  aria-hidden="true"
                />
                <span className="text-[10px]">{label}</span>
              </Link>
            </li>
          );
        })}

      </ul>
    </nav>
  );
}
