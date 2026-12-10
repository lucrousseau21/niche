import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import LogoutButton from "@/components/LogoutButton";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SettingsNicheSelector from "@/components/SettingsNicheSelector";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { data: subscription } = await supabase
    .from("subscriptions")
    .select("plan_name, status")
    .eq("user_id", user.id)
    .maybeSingle();

  const currentPlan = subscription?.plan_name ?? "Découverte";
  const isPlanActive = subscription?.status === "active" || !subscription;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main
        className="wrap"
        style={{
          paddingTop: 48,
          paddingBottom: 72,
          maxWidth: 820,
          width: "100%",
        }}
      >
        <div className="app-h">
          <div>
            <div className="kicker">Mon compte</div>
            <h1 style={{ marginTop: 6 }}>Paramètres</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              Gérez vos préférences, vos niches et votre abonnement.
            </p>
          </div>
          <Link href="/" className="btn btn-ghost btn-sm">
            ← Retour à mon espace
          </Link>
        </div>

        <div className="panel" style={{ marginTop: 28 }}>
          <div className="panel-h">
            <h2>Compte</h2>
          </div>
          <div style={{ padding: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                padding: 16,
                borderRadius: 14,
                background: "var(--sand)",
                border: "1px solid var(--line)",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--muted)",
                  }}
                >
                  Adresse e-mail
                </div>
                <div
                  style={{
                    fontWeight: 600,
                    color: "var(--dark)",
                    marginTop: 2,
                  }}
                >
                  {user.email}
                </div>
              </div>
              <span className="tag" style={{ background: "var(--soft)" }}>
                Connecté
              </span>
            </div>
          </div>
        </div>

        <div className="panel">
          <div className="panel-h">
            <h2>Gestion de l&apos;abonnement</h2>
          </div>
          <div style={{ padding: 20 }}>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                padding: 18,
                borderRadius: 14,
                background: "var(--soft)",
                border: "1px solid #c8efd6",
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: 12,
                    fontWeight: 600,
                    color: "var(--green-ink)",
                  }}
                >
                  Offre actuelle
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    marginTop: 4,
                  }}
                >
                  <b
                    style={{
                      fontFamily: "Outfit, sans-serif",
                      fontSize: 20,
                      color: "var(--dark)",
                    }}
                  >
                    {currentPlan}
                  </b>
                  <span
                    className="tag"
                    style={{
                      background: isPlanActive ? "#dcfce7" : "#fef3c7",
                      color: isPlanActive ? "#15803d" : "#92400e",
                    }}
                  >
                    {isPlanActive ? "Actif" : "En attente / Suspendu"}
                  </span>
                </div>
              </div>

              <Link href="/pricing" className="btn btn-dark btn-sm">
                Mettre à niveau ou changer
              </Link>
            </div>
          </div>
        </div>

        <div style={{ marginTop: 20 }}>
          <SettingsNicheSelector />
        </div>

        <div className="panel">
          <div className="panel-h">
            <h2>Session</h2>
          </div>
          <div style={{ padding: 20 }}>
            <LogoutButton />
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
