import { ThoughtVent } from "@/components/vent/ThoughtVent";
import { NavBar } from "@/components/layout/NavBar";

export default function VentPage() {
  return (
    // Full dark-teal background — a distinct "space" from the Aura dashboard
    <div
      className="min-h-dvh pb-28"
      style={{
        background: "linear-gradient(160deg, #060d1a 0%, #0d1a2e 50%, #0a1a1f 100%)",
      }}
    >
      <div className="mx-auto max-w-lg px-5 pt-10 space-y-7">
        {/* Header */}
        <div className="space-y-1">
          <h1
            className="text-2xl font-semibold tracking-tight"
            style={{ color: "#e2d9f3" }}
          >
            Thought Vent
          </h1>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>
            This space is just for you. Nothing to perform here.
          </p>
        </div>

        <ThoughtVent />
      </div>

      {/* NavBar gets "misty" aura to stay dark + desaturated */}
      <NavBar aura="misty" />
    </div>
  );
}
