import { getMoodHistory, getBurstHistory } from "@/lib/actions/history.actions";
import { HistoryView } from "@/components/history/HistoryView";
import { NavBar } from "@/components/layout/NavBar";
import { getSession } from "@/lib/auth";

export default async function HistoryPage() {
  const user = await getSession();
  if (!user) return null; // layout already redirects

  const [moodLogs, bursts] = await Promise.all([
    getMoodHistory(),
    getBurstHistory(),
  ]);

  return (
    <>
      <HistoryView moodLogs={moodLogs} bursts={bursts} />
      <NavBar />
    </>
  );
}
