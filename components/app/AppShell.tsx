import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { UserProvider } from "@/components/providers/UserProvider";
import AppNav from "./AppNav";

export default async function AppShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const { supabase, user } = await getSessionUser();

  if (!supabase || !user) {
    redirect("/login?redirect=/dashboard");
  }

  const { count } = await supabase
    .from("notifications")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return (
    <UserProvider user={user}>
      <div className="min-h-screen bg-canvas">
        <AppNav user={user} unread={count ?? 0} />
        <div className="lg:pl-64">
          <main className="mx-auto w-full max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
        </div>
      </div>
    </UserProvider>
  );
}
