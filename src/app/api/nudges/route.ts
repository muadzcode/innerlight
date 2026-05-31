import { getNudge } from "@/lib/nudges";
import type { AuraState } from "@/types";

// GET /api/nudges?state=calm
// Returns a random nudge for the given Aura state.
// Used by client-side components that need a fresh nudge without a full page reload.
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const state = (searchParams.get("state") ?? "neutral") as AuraState;

  const validStates: AuraState[] = ["radiant", "calm", "neutral", "cloudy", "misty"];
  if (!validStates.includes(state)) {
    return Response.json({ error: "Invalid state." }, { status: 400 });
  }

  const nudge = getNudge(state);
  return Response.json(nudge, {
    headers: { "Cache-Control": "no-store" },
  });
}
