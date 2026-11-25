import AppShell from "@/components/app/AppShell";
import CvBuilderClient from "./CvBuilderClient";

export const dynamic = "force-dynamic";

export default function CvBuilderPage() {
  return (
    <AppShell>
      <CvBuilderClient />
    </AppShell>
  );
}
