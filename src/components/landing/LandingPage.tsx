"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";

// ─── Data ─────────────────────────────────────────────────────────────────────

const FEATURES = [
  { emoji: "🌗", title: "Daily check-in",        desc: "Pick how you're feeling — no numbers, no scales. Optional private note." },
  { emoji: "💨", title: "Thought vent",           desc: "Write freely. Keep it or release it — released thoughts are gone from the database forever." },
  { emoji: "🫙", title: "Emotional jar",          desc: "Log micro-emotions throughout the day. The jar fills and shifts color with your mood blend." },
  { emoji: "💬", title: "Self-dialogue",          desc: "Talk to yourself through named voices — Future Me, The Critic, The Calm Part." },
  { emoji: "✅", title: "Gentle goals",           desc: "Small, low-pressure daily goals. No streaks, no scores. 'Just breathe' counts." },
  { emoji: "📊", title: "History & export",       desc: "See your mood trend over 7 or 30 days. Export a report for your therapist." },
  { emoji: "🌬️", title: "Breathing exercises",      desc: "Box breathing, 4-7-8, and 5-4-3-2-1 grounding — guided exercises to slow down and come back to yourself." },
  { emoji: "🪞",  title: "Weekly reflection",       desc: "A gentle Sunday prompt to look back at the week — three quiet questions, no data saved, just you and your thoughts." },
  { emoji: "🗑️", title: "Full account deletion",   desc: "Delete your account and every piece of data in one step. No email, no waiting period, no trace left behind." },
];

const TARGET_USERS = [
  { emoji: "🌧️", label: "Living with depression",        desc: "Low-pressure tracking that doesn't demand you perform wellness." },
  { emoji: "😰", label: "Managing anxiety",               desc: "Body-aware prompts and a space to offload spiraling thoughts." },
  { emoji: "🌀", label: "Processing emotions",            desc: "For anyone who feels a lot but struggles to name it." },
  { emoji: "🩺", label: "In therapy or seeking help",     desc: "The report gives your care team months of patterns in one document." },
  { emoji: "🤫", label: "Needing a private space",        desc: "No social feeds, no followers, no one watching. Just you." },
  { emoji: "🌱", label: "Starting their journey",         desc: "Gentle enough for someone who has never tracked their mood before." },
];

const BENEFITS = [
  { emoji: "🔒", title: "Truly private",        desc: "Released thoughts are deleted at the database level — not archived, not readable by anyone, not even us." },
  { emoji: "🚫", title: "No gamification",      desc: "No streaks to break, no scores to chase, no badges. The app doesn't reward you for performing wellness." },
  { emoji: "📋", title: "Clinical value",       desc: "The mood history and export feature gives real data to bring to therapy — patterns that take months to surface in sessions." },
  { emoji: "🌐", title: "Works anywhere",       desc: "Runs in your browser. No app store, no download. Open it when you need it." },
  { emoji: "💸", title: "Free to use",          desc: "No subscription, no paywall, no freemium tricks. Just create an account and start." },
  { emoji: "🧘", title: "Low effort",           desc: "Every feature is designed to be done in under 2 minutes — built for low-energy, low-motivation days." },
];

const FAQS = [
  { q: "Is my data private?",                   a: "Yes. Nothing is shared or visible to others. When you release a thought, it's deleted from the database — not hidden, gone." },
  { q: "Do I need to pay?",                     a: "No. Innerlight is free to use. No subscription, no premium tier." },
  { q: "Is this a replacement for therapy?",    a: "No. Innerlight is a personal companion tool — it can support your mental health journey but doesn't replace professional care." },
  { q: "Who can see my entries?",               a: "Only you. There are no social features, no sharing, no admins reading your data." },
  { q: "Can I export my data?",                 a: "Yes. The History page has an Export button that generates a clean report you can save as PDF or bring to a session." },
  { q: "What if I'm in crisis?",                a: "The app surfaces crisis resources (Befrienders KL, Talian Kasih) when you log distressed emotions or check in as 'Really struggling'." },
];

const NAV_LINKS = [
  { label: "About",       href: "#about"    },
  { label: "Features",    href: "#features" },
  { label: "Who it's for",href: "#who"      },
  { label: "Benefits",    href: "#benefits" },
  { label: "FAQ",         href: "#faq"      },
];

// ─── Nav ──────────────────────────────────────────────────────────────────────

function Nav() {
  const [open, setOpen] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50"
      style={{
        background: "rgba(255,255,255,0.92)",
        backdropFilter: "blur(14px)",
        borderBottom: "1px solid rgba(203,213,225,0.35)",
      }}
    >
      <div className="max-w-5xl mx-auto px-5 h-14 flex items-center justify-between">
        {/* Logo */}
        <a href="#" className="flex items-center gap-2">
          <span className="text-xl">🌿</span>
          <span className="font-bold text-slate-700">Innerlight</span>
        </a>

        {/* Desktop nav links */}
        <nav className="hidden md:flex items-center gap-6" aria-label="Main">
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              className="text-sm text-slate-500 hover:text-violet-600 transition-colors"
            >
              {label}
            </a>
          ))}
        </nav>

        {/* Auth buttons */}
        <div className="hidden md:flex items-center gap-3">
          <Link href="/login" className="text-sm text-slate-500 hover:text-slate-700 font-medium transition-colors">
            Sign in
          </Link>
          <Link
            href="/signup"
            className="text-sm px-4 py-2 rounded-xl font-semibold transition-all hover:-translate-y-px"
            style={{ background: "#7c3aed", color: "#fff" }}
          >
            Get started
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          type="button"
          className="md:hidden p-2 rounded-lg text-slate-500"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div
          className="md:hidden px-5 py-4 space-y-3"
          style={{ borderTop: "1px solid rgba(203,213,225,0.3)" }}
        >
          {NAV_LINKS.map(({ label, href }) => (
            <a
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className="block text-sm text-slate-600 py-1.5"
            >
              {label}
            </a>
          ))}
          <div className="flex gap-3 pt-2">
            <Link href="/login" className="flex-1 text-center text-sm py-2 rounded-xl border border-slate-200 text-slate-600">
              Sign in
            </Link>
            <Link href="/signup" className="flex-1 text-center text-sm py-2 rounded-xl font-semibold text-white"
              style={{ background: "#7c3aed" }}>
              Get started
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── Section wrapper ──────────────────────────────────────────────────────────

function Section({
  id, children, bg = "#fff",
}: {
  id: string; children: React.ReactNode; bg?: string;
}) {
  return (
    <section id={id} className="py-20 px-5" style={{ background: bg }}>
      <div className="max-w-5xl mx-auto">{children}</div>
    </section>
  );
}

function SectionHeader({ tag, title, sub }: { tag: string; title: string; sub?: string }) {
  return (
    <div className="text-center mb-12">
      <span
        className="text-xs font-semibold uppercase tracking-widest px-3 py-1 rounded-full"
        style={{ background: "#ede9fe", color: "#7c3aed" }}
      >
        {tag}
      </span>
      <h2 className="text-2xl md:text-3xl font-bold text-slate-800 mt-4 mb-3">{title}</h2>
      {sub && <p className="text-slate-500 max-w-xl mx-auto text-sm leading-relaxed">{sub}</p>}
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export function LandingPage() {
  return (
    <div className="min-h-dvh bg-white">
      <Nav />

      {/* ── Hero ── */}
      <section
        className="pt-32 pb-20 px-5 text-center"
        style={{ background: "linear-gradient(160deg, #faf5ff 0%, #f0f4ff 60%, #f5f3ff 100%)" }}
      >
        <div className="max-w-2xl mx-auto">
          <p
            className="text-xs font-semibold uppercase tracking-widest mb-5 inline-block px-3 py-1 rounded-full"
            style={{ background: "#ede9fe", color: "#7c3aed" }}
          >
            Private · Gentle · Yours
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-slate-800 leading-tight mb-5">
            A quiet space for your mental health
          </h1>
          <p className="text-lg text-slate-500 leading-relaxed mb-8 max-w-xl mx-auto">
            Check in with yourself, process your thoughts, and understand your emotional patterns —
            privately, without judgment, at your own pace.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/signup"
              className="px-8 py-3.5 rounded-2xl font-semibold text-base transition-all hover:-translate-y-0.5"
              style={{ background: "#7c3aed", color: "#fff", boxShadow: "0 4px 20px rgba(124,58,237,0.3)" }}
            >
              Start for free
            </Link>
            <a
              href="#about"
              className="px-8 py-3.5 rounded-2xl font-semibold text-base transition-colors"
              style={{ background: "rgba(255,255,255,0.8)", color: "#475569", border: "1.5px solid rgba(203,213,225,0.6)" }}
            >
              Learn more ↓
            </a>
          </div>
        </div>
      </section>

      {/* ── About ── */}
      <Section id="about" bg="#fff">
        <SectionHeader
          tag="About"
          title="Built for real mental health, not wellness theatre"
          sub="Most mental health apps push streaks, scores, and gamified progress. Innerlight doesn't. It was built around one idea: sometimes you just need a space that holds your feelings without asking anything back."
        />
        <div className="grid md:grid-cols-3 gap-5">
          {[
            { emoji: "🔒", title: "Private by design",     body: "Nothing is shared. Released thoughts are deleted from the database entirely — not archived, not readable by anyone." },
            { emoji: "🌿", title: "No pressure, ever",     body: "No streaks to maintain, no scores to improve. The app meets you where you are, not where it thinks you should be." },
            { emoji: "🩺", title: "Clinically grounded",   body: "Features are informed by CBT and mood disorder management — without clinical jargon or overwhelming complexity." },
          ].map(({ emoji, title, body }) => (
            <div key={title} className="rounded-2xl px-6 py-6 text-center"
              style={{ background: "#faf5ff", border: "1.5px solid #ede9fe" }}>
              <p className="text-3xl mb-3">{emoji}</p>
              <h3 className="font-semibold text-slate-700 mb-2">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Features ── */}
      <Section id="features" bg="#faf5ff">
        <SectionHeader
          tag="Features"
          title="Everything you need, nothing you don't"
          sub="Each feature is designed to be used in under 2 minutes — built for low-energy, low-motivation days."
        />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {FEATURES.map(({ emoji, title, desc }) => (
            <div key={title} className="rounded-2xl px-5 py-5 space-y-2"
              style={{ background: "rgba(255,255,255,0.8)", border: "1.5px solid rgba(203,213,225,0.4)" }}>
              <p className="text-2xl">{emoji}</p>
              <h3 className="font-semibold text-slate-700">{title}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Who it's for ── */}
      <Section id="who" bg="#fff">
        <SectionHeader
          tag="Who it's for"
          title="You don't have to be in crisis to use this"
          sub="Innerlight is for anyone who wants to understand themselves better — wherever they are in their mental health journey."
        />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {TARGET_USERS.map(({ emoji, label, desc }) => (
            <div key={label} className="rounded-2xl px-5 py-5 space-y-2"
              style={{ background: "#faf5ff", border: "1.5px solid #ede9fe" }}>
              <p className="text-2xl">{emoji}</p>
              <h3 className="font-semibold text-slate-700">{label}</h3>
              <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Benefits ── */}
      <Section id="benefits" bg="#f8f9ff">
        <SectionHeader
          tag="Benefits"
          title="Why Innerlight over everything else"
          sub="There are hundreds of wellness apps. Here's what makes this one different."
        />
        <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
          {BENEFITS.map(({ emoji, title, desc }) => (
            <div key={title} className="rounded-2xl px-5 py-5 space-y-2 flex gap-4 items-start"
              style={{ background: "rgba(255,255,255,0.85)", border: "1.5px solid rgba(203,213,225,0.35)" }}>
              <span className="text-2xl shrink-0">{emoji}</span>
              <div>
                <h3 className="font-semibold text-slate-700 mb-1">{title}</h3>
                <p className="text-sm text-slate-500 leading-relaxed">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* ── FAQ ── */}
      <Section id="faq" bg="#fff">
        <SectionHeader
          tag="FAQ"
          title="Common questions"
        />
        <div className="max-w-2xl mx-auto space-y-4">
          {FAQS.map(({ q, a }) => (
            <div key={q} className="rounded-2xl px-5 py-4"
              style={{ background: "#faf5ff", border: "1.5px solid #ede9fe" }}>
              <p className="font-semibold text-slate-700 mb-1.5">{q}</p>
              <p className="text-sm text-slate-500 leading-relaxed">{a}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── CTA ── */}
      <section className="py-20 px-5 text-center"
        style={{ background: "linear-gradient(135deg, #faf5ff 0%, #ede8fe 100%)" }}>
        <div className="max-w-xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-800 mb-4">Ready to check in with yourself?</h2>
          <p className="text-slate-500 mb-8">Free, private, no ads. Just a quiet space that's yours.</p>
          <Link
            href="/signup"
            className="inline-block px-10 py-4 rounded-2xl font-semibold text-base transition-all hover:-translate-y-0.5"
            style={{ background: "#7c3aed", color: "#fff", boxShadow: "0 4px 20px rgba(124,58,237,0.3)" }}
          >
            Create your account
          </Link>
          <p className="text-xs text-slate-400 mt-4">No credit card. No commitment.</p>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="py-10 px-5" style={{ borderTop: "1px solid #f1f5f9" }}>
        <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="text-lg">🌿</span>
            <span className="font-semibold text-slate-600">Innerlight</span>
            <span className="text-slate-300 ml-2 text-xs">A private mental wellness companion.</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-5 text-xs text-slate-400">
            {NAV_LINKS.map(({ label, href }) => (
              <a key={href} href={href} className="hover:text-slate-600 transition-colors">{label}</a>
            ))}
            <Link href="/login" className="hover:text-slate-600 transition-colors">Sign in</Link>
            <Link href="/signup" className="hover:text-slate-600 transition-colors">Sign up</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
