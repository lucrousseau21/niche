import type { Metadata } from "next";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Link from "next/link";
import { CheckSvg } from "@/components/DomainCover";
import { FAQ_ITEMS } from "@/lib/niche-data";

export const metadata: Metadata = {
  title: "Tarifs | Niche.",
  description:
    "Comparez les offres Niche pour démarrer votre veille sectorielle, de l'essai gratuit à l'abonnement entreprise.",
};

const plans = [
  {
    name: "Découverte",
    price: "0 €",
    per: "/mois",
    description: "Pour tester Niche",
    features: [
      "1 newsletter / semaine",
      "1 niche au choix",
      "1 niveau de lecture",
      "Avec publicités",
    ],
    buttonText: "Commencer gratuitement",
    href: "/paiement?plan=Découverte&price=0€",
    popular: false,
  },
  {
    name: "Premium",
    price: "5,90 €",
    per: "/mois",
    description: "Accès illimité à toutes les fonctionnalités",
    features: [
      "1 newsletter / jour",
      "Niches illimitées",
      "3 niveaux de lecture par niche",
      "Version audio de chaque actu",
      "Base de connaissances",
      "Dashboard complet",
    ],
    buttonText: "Passer au Premium",
    href: "/paiement?plan=Premium&price=5.90€",
    popular: true,
  },
  {
    name: "Entreprise",
    price: "Sur devis",
    per: "",
    description: "Pour les équipes et les intégrations",
    features: [
      "Support prioritaire",
      "Intégrations API",
      "Sécurité avancée",
      "100 % personnalisable",
      "Accompagnement onboarding",
    ],
    buttonText: "Contactez-nous",
    href: "/contact#entreprise",
    popular: false,
  },
];

export default function Pricing() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main style={{ flex: 1 }}>
        <section className="band">
          <div className="wrap sec">
            <div className="center">
              <div className="kicker">Tarifs</div>
              <h1 className="h2" style={{ marginTop: 8 }}>
                Choisissez votre formule
              </h1>
              <p className="lead">
                Transparence totale. Pas de frais cachés. Annulation en un clic.
              </p>
            </div>

            <div className="plans">
              {plans.map((p) => (
                <div
                  key={p.name}
                  className={`plan${p.popular ? " pop" : ""}`}
                >
                  {p.popular && (
                    <span className="pop-tag">Le plus populaire</span>
                  )}
                  <div>
                    <h3>{p.name}</h3>
                    <div className="desc">{p.description}</div>
                  </div>
                  <div className="price">
                    <b>{p.price}</b>
                    {p.per && <span>{p.per}</span>}
                  </div>
                  <ul>
                    {p.features.map((f) => (
                      <li key={f}>
                        <CheckSvg color={p.popular ? "#4ade80" : "#16a34a"} />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Link className="btn" href={p.href}>
                    {p.buttonText}
                  </Link>
                </div>
              ))}
            </div>

            <p
              style={{
                textAlign: "center",
                fontSize: 14,
                color: "var(--muted)",
                margin: "28px 0 0",
              }}
            >
              Toutes les formules incluent : annulation en 1 clic · garantie
              satisfait ou remboursé 30 jours · support réactif
            </p>
          </div>
        </section>

        <section className="wrap sec">
          <div className="center">
            <div className="kicker">Questions fréquentes</div>
            <h2 className="h2">Tout ce qu&apos;il faut savoir</h2>
          </div>
          <div className="faq">
            {FAQ_ITEMS.map((item, idx) => (
              <details key={item.q} open={idx === 0}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
