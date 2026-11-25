import AppShell from "@/components/app/AppShell";
import SKPIClient from "./SKPIClient";

export const dynamic = "force-dynamic";

export default function SKPIPage() {
  return (
    <AppShell>
      <SKPIClient />
    </AppShell>
  );
}
