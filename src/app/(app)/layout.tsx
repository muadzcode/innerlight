import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";

// Full session validation — middleware only checks cookie presence.
// This confirms the session is real and not expired before rendering any page.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const user = await getSession();
  if (!user) redirect("/login");
  return <>{children}</>;
}
