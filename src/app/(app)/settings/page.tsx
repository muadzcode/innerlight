import { getSession } from "@/lib/auth";
import { getProfile } from "@/lib/actions/settings.actions";
import { SettingsView } from "@/components/settings/SettingsView";

export default async function SettingsPage() {
  const user = await getSession();
  if (!user) return null;

  const profile = await getProfile();

  return (
    <SettingsView
      profile={profile}
      realName={user.real_name}
      username={user.username}
    />
  );
}
