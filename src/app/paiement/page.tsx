import Link from "next/link";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckSvg } from "@/components/DomainCover";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Paiement - Niche",
  description: "Récapitulatif de l'abonnement choisi avant le paiement.",
};

const plans: Record<
  string,
  {
    price: string;
    description: string;
    features: string[];
  }
> = {
  Découverte: {
    price: "0€",
    description:
      "Testez Niche gratuitement avant de passer à une offre payante.",
    features: [
      "1 newsletter / semaine",
      "Niches illimitées",
      "Accès basique",
      "Avec publicités",
    ],
  },
  Premium: {
    price: "5.90€",
    description: "Accès illimité à toutes les fonctionnalités premium.",
    features: [
      "Une newsletter / jour",
      "Niches illimitées",
      "IA personnalisée",
      "Accès base de données",
      "Dashboard complet",
      "Version audio de chaque actu",
    ],
  },
};

type SearchParams = Promise<{
  plan?: string | string[];
  price?: string | string[];
}>;

const normalizeParam = (value?: string | string[]) =>
  Array.isArray(value) ? value[0] : value;

export default async function CheckoutPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;

  const planName = normalizeParam(params?.plan) ?? "Aucun plan sélectionné";
  const plan = plans[planName];
  const price = normalizeParam(params?.price) ?? plan?.price ?? "-";

  async function handlePayment(formData: FormData) {
    "use server";

    const selectedPlan = formData.get("planName") as string;
    const supabase = await createClient();

    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      redirect("/login");
    }

    if (selectedPlan === "Premium") {
      const STRIPE_CHECKOUT_URL =
        "https://buy.stripe.com/test_bJebJ10OsgizdN15ve93y00";
      const userEmail = user.email ? encodeURIComponent(user.email) : "";
      const urlWithEmail = `${STRIPE_CHECKOUT_URL}?prefilled_email=${userEmail}`;
      redirect(urlWithEmail);
    } else if (selectedPlan === "Découverte") {
      await supabase.from("subscriptions").upsert(
        {
          user_id: user.id,
          plan_name: selectedPlan,
          status: "active",
          updated_at: new Date().toISOString(),
        },
        { onConflict: "user_id" }
      );

      redirect("/settings?success=true");
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main
        className="wrap"
        style={{
          flex: 1,
          paddingTop: 48,
          paddingBottom: 72,
          maxWidth: 780,
          width: "100%",
        }}
      >
        <div className="panel" style={{ marginTop: 0 }}>
          <div style={{ padding: "32px 28px" }}>
            <div style={{ textAlign: "center", marginBottom: 28 }}>
              <div className="kicker">Paiement</div>
              <h1 className="h2" style={{ marginTop: 8 }}>
                Récapitulatif de votre abonnement
              </h1>
              <p className="lead" style={{ marginTop: 10 }}>
                Vérifiez votre choix avant de finaliser votre abonnement.
              </p>
            </div>

            <form action={handlePayment} className="form" style={{ marginTop: 0 }}>
              <input type="hidden" name="planName" value={planName} />

              <div
                style={{
                  borderRadius: 18,
                  border: "1px solid #c8efd6",
                  background: "var(--soft)",
                  padding: 24,
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 16,
                  }}
                >
                  <div>
                    <div className="kicker">Offre sélectionnée</div>
                    <h2 style={{ fontSize: 28, marginTop: 6 }}>{planName}</h2>
                  </div>
                  <div
                    style={{
                      background: "#fff",
                      borderRadius: 16,
                      padding: "14px 20px",
                      textAlign: "center",
                      border: "1px solid var(--line)",
                      minWidth: 120,
                    }}
                  >
                    <div style={{ fontSize: 12, color: "var(--muted)" }}>
                      Prix
                    </div>
                    <div
                      style={{
                        fontFamily: "Outfit, sans-serif",
                        fontSize: 32,
                        fontWeight: 800,
                        color: "var(--dark)",
                        lineHeight: 1.1,
                        marginTop: 4,
                      }}
                    >
                      {price}
                    </div>
                    {price !== "Sur devis" && price !== "0€" && (
                      <span style={{ fontSize: 12, color: "var(--muted)" }}>
                        / mois
                      </span>
                    )}
                  </div>
                </div>

                <p
                  style={{
                    margin: "16px 0 0",
                    color: "var(--body)",
                    fontSize: 15,
                  }}
                >
                  {plan?.description ??
                    "Aucune description disponible pour ce plan."}
                </p>
              </div>

              <div
                style={{
                  borderRadius: 18,
                  border: "1px solid var(--line)",
                  background: "#fff",
                  padding: 24,
                }}
              >
                <h3 style={{ fontSize: 18, marginBottom: 14 }}>
                  Ce que ce plan inclut
                </h3>
                <ul
                  style={{
                    margin: 0,
                    padding: 0,
                    listStyle: "none",
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 10,
                  }}
                >
                  {(plan?.features ?? ["Aucune fonctionnalité disponible"]).map(
                    (feature) => (
                      <li
                        key={feature}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          padding: 12,
                          borderRadius: 12,
                          background: "var(--cream)",
                          border: "1px solid var(--line)",
                          fontSize: 14,
                        }}
                      >
                        <CheckSvg color="#16a34a" />
                        <span>{feature}</span>
                      </li>
                    )
                  )}
                </ul>
              </div>

              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 12,
                  flexWrap: "wrap",
                  paddingTop: 8,
                }}
              >
                <Link href="/pricing" className="btn btn-ghost btn-sm">
                  Retour aux offres
                </Link>
                <button type="submit" className="btn btn-dark">
                  {planName === "Premium"
                    ? "Aller au paiement"
                    : "Activer mon offre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
