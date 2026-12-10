"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Header from "@/components/Header";
import { createClient } from "@/lib/supabase/client";
import { CheckSvg } from "@/components/DomainCover";

export default function Signup() {
  const router = useRouter();
  const supabase = createClient();

  const [lastName, setLastName] = useState("");
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);

    if (!email || !password || !firstName || !lastName || !confirmPassword) {
      setMessage({
        type: "error",
        text: "Remplis tous les champs s'il te plaît.",
      });
      return;
    }

    if (password !== confirmPassword) {
      setMessage({
        type: "error",
        text: "Les mots de passe ne correspondent pas.",
      });
      return;
    }

    if (!acceptedTerms) {
      setMessage({
        type: "error",
        text: "Vous devez accepter les conditions d'utilisation pour continuer.",
      });
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: `${firstName} ${lastName}`,
            first_name: firstName,
            last_name: lastName,
          },
        },
      });

      if (error) {
        setMessage({ type: "error", text: error.message });
        return;
      }

      if (data.session) {
        router.push("/formulaire");
        return;
      }

      if (data.user) {
        const { data: signInData } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInData.session) {
          router.push("/formulaire");
          return;
        }
      }

      setMessage({
        type: "success",
        text: "Compte créé ! Si vous avez activé la confirmation par email, veuillez vérifier votre boîte de réception.",
      });
    } catch {
      setMessage({
        type: "error",
        text: "Une erreur est survenue lors de l'inscription.",
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="auth">
        <aside className="auth-side">
          <div className="kicker" style={{ color: "var(--green)" }}>
            Niche.
          </div>
          <h2>Votre veille, à votre niveau. En 30 secondes.</h2>
          <ul>
            <li>
              <CheckSvg color="#4ade80" />8 niches du digital
            </li>
            <li>
              <CheckSvg color="#4ade80" />3 niveaux : Découverte, Pratique,
              Expert
            </li>
            <li>
              <CheckSvg color="#4ade80" />
              Chaque actu en version audio
            </li>
            <li>
              <CheckSvg color="#4ade80" />
              Annulation en 1 clic, satisfait ou remboursé 30 jours
            </li>
          </ul>
        </aside>

        <section className="auth-main">
          <div className="auth-card">
            <h1>Créer un compte</h1>
            <p className="lead" style={{ marginTop: 8 }}>
              Déjà inscrit ?{" "}
              <Link href="/login" style={{ fontWeight: 600 }}>
                Se connecter
              </Link>
            </p>

            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="row2">
                <div className="field">
                  <label htmlFor="firstName">Prénom</label>
                  <input
                    id="firstName"
                    name="firstName"
                    autoComplete="given-name"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                  />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Nom</label>
                  <input
                    id="lastName"
                    name="lastName"
                    autoComplete="family-name"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                  />
                </div>
              </div>

              <div className="field">
                <label htmlFor="signupEmail">
                  Adresse e-mail professionnelle
                </label>
                <input
                  id="signupEmail"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="vous@entreprise.fr"
                />
              </div>

              <div className="field">
                <label htmlFor="signupPassword">Mot de passe</label>
                <div style={{ position: "relative" }}>
                  <input
                    id="signupPassword"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword
                        ? "Masquer le mot de passe"
                        : "Afficher le mot de passe"
                    }
                    aria-pressed={showPassword}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: 0,
                      cursor: "pointer",
                      color: "var(--muted)",
                      padding: 4,
                    }}
                  >
                    {showPassword ? "Masquer" : "Afficher"}
                  </button>
                </div>
                <small>8 caractères minimum conseillés.</small>
              </div>

              <div className="field">
                <label htmlFor="confirmPassword">
                  Confirmer le mot de passe
                </label>
                <div style={{ position: "relative" }}>
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    style={{ paddingRight: 44 }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Masquer la confirmation du mot de passe"
                        : "Afficher la confirmation du mot de passe"
                    }
                    aria-pressed={showConfirmPassword}
                    style={{
                      position: "absolute",
                      right: 12,
                      top: "50%",
                      transform: "translateY(-50%)",
                      background: "transparent",
                      border: 0,
                      cursor: "pointer",
                      color: "var(--muted)",
                      padding: 4,
                    }}
                  >
                    {showConfirmPassword ? "Masquer" : "Afficher"}
                  </button>
                </div>
              </div>

              <label className="check-line">
                <input
                  type="checkbox"
                  id="terms"
                  required
                  checked={acceptedTerms}
                  onChange={(e) => setAcceptedTerms(e.target.checked)}
                />
                <span>
                  J’accepte les{" "}
                  <Link href="/CGU" style={{ fontWeight: 600 }}>
                    conditions générales
                  </Link>{" "}
                  et la{" "}
                  <Link href="/conf" style={{ fontWeight: 600 }}>
                    politique de confidentialité
                  </Link>
                  .
                </span>
              </label>

              {message && (
                <div
                  className={`p-3 rounded-xl text-sm text-center font-medium ${
                    message.type === "error"
                      ? "bg-red-50 text-red-700"
                      : "bg-green-50 text-green-700"
                  }`}
                  role={message.type === "error" ? "alert" : "status"}
                  aria-live="polite"
                >
                  {message.text}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="btn btn-dark"
                style={{ width: "100%" }}
              >
                {loading
                  ? "Création..."
                  : "Créer mon compte et choisir mes niches"}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
