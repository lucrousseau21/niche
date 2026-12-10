import type { Metadata } from "next";
import React from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "CGU | Niche.",
  description:
    "Conditions Générales d'Utilisation de Niche : fonctionnement du service, accès et responsabilités.",
};

export default function CGU() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="legal" style={{ flex: 1, width: "100%" }}>
        <div className="kicker">Légal</div>
        <h1 style={{ marginTop: 8 }}>
          Conditions Générales d’Utilisation – Niche.
        </h1>
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>
          Dernière mise à jour : 10 décembre 2025
        </p>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>1. Présentation du Service</h2>
          <p>
            Niche. est un service de veille stratégique automatisée édité par
            Niche&amp;Co., ci-après désigné &quot;l&apos;Éditeur&quot;. Le service propose
            l&apos;envoi de newsletters thématiques et l&apos;accès à une application de
            consultation de contenus, basés sur une curation assistée par
            Intelligence Artificielle.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>2. Accès au Service</h2>
          <p>
            L&apos;accès au service Niche. est réservé aux utilisateurs ayant souscrit
            un abonnement valide ou bénéficiant d&apos;une période d&apos;essai gratuite.
            L&apos;utilisateur s&apos;engage à fournir des informations sincères lors de
            son inscription (notamment une adresse email valide) afin de
            garantir la bonne réception des contenus.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>3. Propriété Intellectuelle</h2>
          <p>
            L&apos;ensemble des contenus envoyés par Niche. (synthèses, analyses,
            mises en page, graphiques) est protégé par le droit de la propriété
            intellectuelle.
            <br />
            <strong>Usage strictement personnel :</strong> L&apos;abonnement est
            nominatif. Le transfert, la revente ou la rediffusion publique des
            newsletters (forward massif) est strictement interdit sans
            l&apos;accord de l&apos;Éditeur.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>4. Limitation de Responsabilité</h2>
          <p>
            <strong>Nature de l&apos;information :</strong> Les contenus fournis par
            Niche. sont des synthèses informatives. Ils ne constituent en aucun
            cas un conseil en investissement, un conseil juridique ou une
            incitation à l&apos;achat, notamment pour les thématiques Finance, Crypto
            ou Droit.
            <br />
            <br />
            <strong>Absence de garantie :</strong> Malgré nos efforts pour
            vérifier la fiabilité des sources (notamment via un processus de
            validation humaine), l&apos;Éditeur ne saurait être tenu responsable des
            erreurs, omissions ou &quot;hallucinations&quot; générées par les outils d&apos;IA,
            ni des conséquences de l&apos;utilisation de ces informations par
            l&apos;abonné.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>5. Abonnements et Paiements</h2>
          <p>
            Les abonnements sont souscrits pour une durée déterminée (mensuelle
            ou annuelle) avec reconduction tacite.
            <br />
            <strong>Résiliation :</strong> L&apos;utilisateur peut résilier son
            abonnement à tout moment depuis son espace compte. La résiliation
            prend effet à la fin de la période de facturation en cours. Aucun
            remboursement au prorata n&apos;est effectué pour une période déjà
            entamée.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>6. Modification des CGU</h2>
          <p>
            L&apos;Éditeur se réserve le droit de modifier les présentes conditions à
            tout moment. Les utilisateurs seront informés des mises à jour
            majeures par email.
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
          <Link href="/conf" className="btn btn-ghost btn-sm">
            Politique de confidentialité
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
