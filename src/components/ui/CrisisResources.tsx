"use client";

/**
 * CrisisResources
 * ─────────────────────────────────────────────────────────────────────────────
 * Shown when the user's mood is "Misty" (Really struggling).
 * Tone: gentle, non-clinical, non-alarming. Matches the app's warm voice.
 *
 * Resources listed (Malaysia):
 *   • Befrienders KL — 03-7627 2929 (24/7 emotional support)
 *   • Talian Kasih — 15999 (government welfare & crisis line)
 *   • MIASA — mental health support & community
 */

const RESOURCES = [
  {
    label: "Befrienders KL",
    detail: "03-7627 2929 · 24 jam",
    href: "tel:0376272929",
  },
  {
    label: "Talian Kasih",
    detail: "15999 · Talian krisis kerajaan",
    href: "tel:15999",
  },
  {
    label: "MIASA",
    detail: "miasa.org.my",
    href: "https://miasa.org.my",
  },
];

export function CrisisResources() {
  return (
    <div
      className="rounded-comfy px-5 py-4 space-y-3"
      style={{
        background: "rgba(255,255,255,0.55)",
        border: "1.5px solid rgba(169,179,203,0.35)",
        backdropFilter: "blur(10px)",
      }}
      role="complementary"
      aria-label="Crisis support resources"
    >
      <p className="text-sm font-semibold text-slate-600">
        You don't have to carry this alone.
      </p>
      <p className="text-xs text-slate-500 leading-relaxed">
        If things feel really heavy right now, there are people ready to listen —
        no judgement, no pressure.
      </p>

      <ul className="space-y-2" role="list">
        {RESOURCES.map((r) => (
          <li key={r.label}>
            <a
              href={r.href}
              target={r.href.startsWith("http") ? "_blank" : undefined}
              rel={r.href.startsWith("http") ? "noopener noreferrer" : undefined}
              className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-white/70"
              style={{ color: "#556188" }}
            >
              <span className="font-medium">{r.label}</span>
              <span className="text-xs text-slate-400 shrink-0">{r.detail}</span>
            </a>
          </li>
        ))}
      </ul>

      <div className="pt-1 border-t border-slate-200/60">
        <a
          href="/breathe"
          className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-white/70"
          style={{ color: "#556188" }}
        >
          <span className="font-medium">Breathing exercise</span>
          <span className="text-xs text-slate-400 shrink-0">Try one now →</span>
        </a>
      </div>
    </div>
  );
}
