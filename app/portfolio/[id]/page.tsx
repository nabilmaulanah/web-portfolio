import PublicHeader from "@/components/site/PublicHeader";
import Footer from "@/components/Footer";
import { getSessionUser } from "@/lib/auth";
import PortfolioDetail from "./PortfolioDetail";

export const dynamic = "force-dynamic";

export default async function PortfolioDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { user } = await getSessionUser();

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader user={user ? { nama: user.nama, role: user.role } : null} />
      <main className="container-page py-10">
        <PortfolioDetail id={id} viewerId={user?.id ?? null} />
      </main>
      <Footer />
    </div>
  );
}
