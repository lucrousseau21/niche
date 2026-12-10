import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Politique de confidentialité | Niche.",
  description:
    "Politique de confidentialité Niche : protection des données, usages, cookies et droits RGPD.",
};

export default function PolitiqueConfidentialite() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="legal" style={{ flex: 1, width: "100%" }}>
        <div className="kicker">Légal</div>
        <h1 style={{ marginTop: 8 }}>Politique de Confidentialité – Niche.</h1>
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>
          Dernière mise à jour : 29 octobre 2026
        </p>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>1. Les données que nous collectons</h2>
          <p>
            Pour faire fonctionner notre algorithme de personnalisation
            (&quot;Deep Filtering&quot;), nous collectons les informations suivantes :
          </p>
          <ul style={{ paddingLeft: 20, marginTop: 12 }}>
            <li>
              <strong>Données d&apos;identité :</strong> Adresse email (obligatoire),
              Nom/Prénom (facultatif).
            </li>
            <li>
              <strong>Données de préférences :</strong> Thématiques suivies,
              niveau d&apos;expertise (Débutant/Expert).
            </li>
            <li>
              <strong>Données de paiement :</strong> informations de suivi
              d’abonnement et de transaction traitées par Stripe ; Niche ne
              reçoit pas les numéros complets de carte bancaire.
            </li>
            <li>
              <strong>Données d&apos;usage :</strong> Taux d&apos;ouverture, clics,
              temps de lecture pour améliorer la pertinence du contenu.
            </li>
          </ul>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>2. Utilisation des données</h2>
          <p>Vos données sont utilisées exclusivement pour :</p>
          <ul style={{ paddingLeft: 20, marginTop: 12 }}>
            <li>Vous envoyer votre newsletter personnalisée.</li>
            <li>
              Gérer votre abonnement et vos paiements (via notre prestataire
              Stripe).
            </li>
            <li>
              Assurer la sécurité, le fonctionnement et l’amélioration du
              service.
            </li>
            <li>
              Améliorer nos algorithmes grâce à l&apos;analyse anonymisée des
              tendances de lecture.
            </li>
          </ul>
          <p style={{ fontWeight: 600, marginTop: 12 }}>
            Nous ne revendons jamais vos données personnelles à des tiers.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>
            3. Partage avec des tiers (Sous‑traitants)
          </h2>
          <p>
            Certaines données peuvent être partagées avec des prestataires
            indispensables :
          </p>
          <ul style={{ paddingLeft: 20, marginTop: 12 }}>
            <li>
              <strong>Paiement :</strong> Stripe, pour la gestion des
              paiements. Les coordonnées bancaires sont saisies dans les
              composants de paiement Stripe.
            </li>
            <li>
              <strong>Hébergement et données de compte :</strong> Vercel et
              Supabase, selon les services utilisés.
            </li>
          </ul>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>4. Vos droits (RGPD)</h2>
          <p>
            Conformément au RGPD, vous disposez notamment de droits d’accès, de
            rectification, d’effacement, de limitation, d’opposition et de
            portabilité lorsque les conditions légales sont réunies. Pour
            exercer vos droits ou poser une question sur vos données, écrivez à :
          </p>
          <p style={{ fontWeight: 600, marginTop: 8 }}>
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>
          </p>
          <p>
            Vous pouvez également introduire une réclamation auprès de la CNIL.
            Nous répondrons dans les délais prévus par le RGPD.
          </p>
          <p>
            Vous pouvez également vous opposer à l’envoi de communications
            facultatives en utilisant le moyen de désinscription indiqué dans
            le message concerné.
          </p>
        </section>

        <section id="cookies" className="legal-card">
          <h2 style={{ marginTop: 0 }}>5. Cookies</h2>
          <p>
            Les cookies et traceurs nécessaires à la connexion et à la sécurité
            sont utilisés pour fournir le service. Le script Google Analytics
            n’est chargé qu’après votre accord explicite pour la mesure
            d’audience. Vous pouvez refuser ces traceurs ou modifier votre choix
            à tout moment avec le lien « Gérer les cookies » en bas de chaque
            page. Le refus n’empêche pas l’utilisation du service.
          </p>
          <p>
            Le détail des durées de conservation, des bases légales et des
            éventuels transferts hors de l’Espace économique européen doit être
            confirmé selon les paramétrages effectivement utilisés par Niche et
            ses prestataires.
          </p>
        </section>

        <div
          style={{
            marginTop: 32,
            display: "flex",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <Link href="/" className="btn btn-dark btn-sm">
            Retour à l&apos;accueil
          </Link>
          <Link href="/CGU" className="btn btn-ghost btn-sm">
            Conditions Générales d&apos;Utilisation
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
