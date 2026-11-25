import PublicHeader from "@/components/site/PublicHeader";
import Footer from "@/components/Footer";
import { getSessionUser } from "@/lib/auth";
import PortfolioSearch from "./PortfolioSearch";

export const dynamic = "force-dynamic";

export default async function PortfolioPage() {
  const { user } = await getSessionUser();

  return (
    <div className="min-h-screen bg-canvas">
      <PublicHeader user={user ? { nama: user.nama, role: user.role } : null} />
      <main className="container-page py-10">
        <PortfolioSearch />
      </main>
      <Footer />
    </div>
  );
}
