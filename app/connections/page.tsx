import AppShell from "@/components/app/AppShell";
import ConnectionsClient from "./ConnectionsClient";

export const dynamic = "force-dynamic";

export default function ConnectionsPage() {
  return (
    <AppShell>
      <ConnectionsClient />
    </AppShell>
  );
}
