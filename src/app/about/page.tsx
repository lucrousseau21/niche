import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "À propos | Niche.",
  description:
    "Découvrez Niche, la plateforme de veille stratégique qui simplifie l’analyse sectorielle pour les professionnels.",
};

export default function About() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="legal" style={{ flex: 1, width: "100%" }}>
        <div className="kicker">À propos</div>
        <h1 style={{ marginTop: 8 }}>À propos de Niche.</h1>
        <p className="lead">
          Nous utilisons la technologie pour faire grandir vos idées. Niche est
          une application de veille conçue pour faire gagner du temps aux
          professionnels, à lire ou à écouter, à votre niveau.
        </p>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>Notre mission</h2>
          <p>
            Fournir l&apos;essentiel, personnalisé selon votre niveau et vos
            domaines du digital, en 5 minutes par semaine.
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
          <Link href="/actus" className="btn btn-dark btn-sm">
            Découvrir les actus
          </Link>
          <Link href="/contact" className="btn btn-ghost btn-sm">
            Nous contacter
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
