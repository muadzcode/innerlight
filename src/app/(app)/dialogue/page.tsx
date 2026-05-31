import { getSessions } from "@/lib/actions/dialogue.actions";
import { DialogueView } from "@/components/dialogue/DialogueView";
import { NavBar } from "@/components/layout/NavBar";
import { getSession } from "@/lib/auth";

export default async function DialoguePage() {
  const user = await getSession();
  if (!user) return null;

  const sessions = await getSessions();

  return (
    <>
      <DialogueView initialSessions={sessions} />
      <NavBar />
    </>
  );
}
