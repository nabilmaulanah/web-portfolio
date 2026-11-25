import { redirect } from "next/navigation";
import AppShell from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/auth";
import AdminSkpiClient from "./AdminSkpiClient";

export const dynamic = "force-dynamic";

export default async function AdminSkpiPage() {
  const ctx = await requireAdmin();
  if (!ctx) redirect("/dashboard");

  return (
    <AppShell>
      <AdminSkpiClient />
    </AppShell>
  );
}
