"use client";

import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useNiche } from "@/components/NicheProvider";

export default function NotFound() {
  const { openPalette } = useNiche();

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="nf404" style={{ flex: 1 }}>
        <div>
          <b>404</b>
          <h1 style={{ fontSize: 32, marginTop: 10 }}>
            Cette page n’existe pas (ou plus).
          </h1>
          <p className="lead">
            L’actu que vous cherchez a peut-être changé d’adresse.
          </p>
          <div
            style={{
              display: "flex",
              gap: 12,
              justifyContent: "center",
              flexWrap: "wrap",
              marginTop: 24,
            }}
          >
            <Link className="btn btn-dark" href="/">
              Retour à l’accueil
            </Link>
            <Link className="btn btn-ghost" href="/actus">
              Toutes les actus
            </Link>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={openPalette}
            >
              Rechercher
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}
