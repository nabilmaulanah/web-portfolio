import AppShell from "@/components/app/AppShell";
import { redirect } from "next/navigation";
import ProfileForm from "./ProfileForm";
import { getSessionUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const { supabase, user } = await getSessionUser();

  if (!supabase || !user) {
    redirect("/login?redirect=/profile");
  }

  return (
    <AppShell>
      <ProfileForm user={user} />
    </AppShell>
  );
}
