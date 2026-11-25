import { redirect } from "next/navigation";
import AppShell from "@/components/app/AppShell";
import { requireAdmin } from "@/lib/auth";
import AdminSkpiReview from "./AdminSkpiReview";

export const dynamic = "force-dynamic";

export default async function ReviewSkpiPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const ctx = await requireAdmin();
  if (!ctx) redirect("/dashboard");
  const { id } = await params;

  return (
    <AppShell>
      <AdminSkpiReview id={id} />
    </AppShell>
  );
}
