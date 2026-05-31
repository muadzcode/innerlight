import { MoodPicker } from "@/components/checkin/MoodPicker";
import { NavBar } from "@/components/layout/NavBar";
import { ComfyCard } from "@/components/ui/ComfyCard";

export default function CheckInPage() {
  return (
    <div className="min-h-dvh flex flex-col items-center justify-center px-5 py-12 pb-28">
      <div className="w-full max-w-sm space-y-6">
        <ComfyCard padding="lg">
          <div className="space-y-2 mb-6">
            <h1 className="text-xl font-semibold text-slate-700">
              How are you?
            </h1>
            <p className="text-sm text-slate-400">
              No right answer. Just where you are right now.
            </p>
          </div>
          <MoodPicker />
        </ComfyCard>
      </div>
      <NavBar />
    </div>
  );
}
