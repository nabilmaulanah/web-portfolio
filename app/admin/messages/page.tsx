import { redirect } from "next/navigation";
import AppShell from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/auth";
import AdminMessagesClient from "./AdminMessagesClient";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const ctx = await requireAdmin();
  if (!ctx) redirect("/dashboard");

  return (
    <AppShell>
      <AdminMessagesClient />
    </AppShell>
  );
}
