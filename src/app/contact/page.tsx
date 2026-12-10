"use client";

import React, { useMemo, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CheckSvg } from "@/components/DomainCover";
import { useNiche } from "@/components/NicheProvider";

const SUBJECT_OPTIONS = [
  { value: "question", label: "Une question sur Niche" },
  { value: "entreprise", label: "Offre Entreprise" },
  { value: "partenariat", label: "Partenariat" },
  { value: "presse", label: "Presse" },
  { value: "compte", label: "Mon compte" },
];

export default function ContactPage() {
  const { toast } = useNiche();

  const initialSujet = useMemo(() => {
    if (typeof window === "undefined") return "question";
    const hash = window.location.hash.slice(1);
    if (SUBJECT_OPTIONS.some((o) => o.value === hash)) return hash;
    return "question";
  }, []);

  const [nom, setNom] = useState("");
  const [societe, setSociete] = useState("");
  const [email, setEmail] = useState("");
  const [sujet, setSujet] = useState(initialSujet);
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nom.trim() || !email.trim() || !message.trim()) {
      toast("Merci de remplir votre nom, votre e-mail et votre message.");
      return;
    }
    const sujetLabel =
      SUBJECT_OPTIONS.find((o) => o.value === sujet)?.label || sujet;
    const subj = `[Niche] ${sujetLabel} — ${nom}`;
    const body = `${message}\n\n— ${nom}${societe ? ` (${societe})` : ""}\n${email}`;
    window.location.href = `mailto:niche.edito@gmail.com?subject=${encodeURIComponent(
      subj
    )}&body=${encodeURIComponent(body)}`;
    toast("Votre messagerie s’ouvre avec le message prêt à envoyer");
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="auth" style={{ flex: 1 }}>
        <aside className="auth-side">
          <div className="kicker" style={{ color: "var(--green)" }}>
            Niche.
          </div>
          <h2>Parlons de votre veille.</h2>
          <ul>
            <li>
              <CheckSvg color="#4ade80" />
              Offre Entreprise : intégrations API, sécurité avancée, onboarding
            </li>
            <li>
              <CheckSvg color="#4ade80" />
              Partenariats et presse
            </li>
            <li>
              <CheckSvg color="#4ade80" />
              Une question sur votre compte
            </li>
          </ul>
        </aside>

        <section className="auth-main">
          <div className="auth-card" style={{ width: "min(520px, 100%)" }}>
            <h1>Nous contacter</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              Ou écrivez-nous directement à{" "}
              <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>.
            </p>

            <form className="form" onSubmit={handleSubmit}>
              <div className="row2">
                <div className="field">
                  <label htmlFor="c-nom">Nom</label>
                  <input
                    id="c-nom"
                    name="nom"
                    autoComplete="name"
                    required
                    value={nom}
                    onChange={(e) => setNom(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="c-soc">
                    Entreprise <span className="muted">(facultatif)</span>
                  </label>
                  <input
                    id="c-soc"
                    name="societe"
                    autoComplete="organization"
                    value={societe}
                    onChange={(e) => setSociete(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="c-email">Adresse e-mail</label>
                <input
                  id="c-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>

              <div className="field">
                <label htmlFor="c-sujet">Sujet</label>
                <select
                  id="c-sujet"
                  name="sujet"
                  value={sujet}
                  onChange={(e) => setSujet(e.target.value)}
                >
                  {SUBJECT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="field">
                <label htmlFor="c-msg">Message</label>
                <textarea
                  id="c-msg"
                  name="message"
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-dark"
                style={{ width: "100%" }}
              >
                Envoyer le message
              </button>
            </form>
            <p className="demo-note">
              Le bouton ouvre votre messagerie avec le message prêt à envoyer.
            </p>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
