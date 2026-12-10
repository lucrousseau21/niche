import { createClient } from "@/lib/supabase/server";
import Header from "@/components/Header";
import DashboardHome from "@/components/DashboardHome";
import { fetchUserMvpSubjects } from "@/lib/profil-preferences";

export const dynamic = "force-dynamic";

export default async function AppPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const subjects = user ? await fetchUserMvpSubjects(supabase, user.id) : [];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <DashboardHome
        user={user}
        subjects={subjects}
        defaultSub="bibliotheque"
      />
    </div>
  );
}
