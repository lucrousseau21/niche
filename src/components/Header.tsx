"use client";

import Link from "next/link";
import Image from "next/image";
import { createClient } from "@/lib/supabase/client";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { useNiche } from "@/components/NicheProvider";

export default function Header() {
  const [user, setUser] = useState<User | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
  const { openPalette, openOnboarding } = useNiche();

  useEffect(() => {
    const supabase = createClient();
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUser(user);
    };
    getUser();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
    setIsMenuOpen(false);
    router.refresh();
    router.push("/");
  };

  const isAdmin =
    user?.email === "luc.rousseaupro@gmail.com" ||
    user?.user_metadata?.grade === "admin";

  const niveauxHref = user ? "/accueil#niveaux" : "/#niveaux";
  const audioHref = user ? "/accueil#audio" : "/#audio";
  const tarifsHref = user ? "/pricing" : "/#tarifs";
  const espaceHref = user ? "/" : "/app";

  const isActusActive =
    pathname?.startsWith("/actus") || pathname?.startsWith("/niches");
  const isEspaceActive =
    pathname === "/app" || (Boolean(user) && pathname === "/");

  return (
    <header className="top">
      <div className="wrap nav">
        {/* Vrai logo Niche */}
        <Link href="/" className="logo" aria-label="Niche, accueil">
          <Image
            src="/images/Logo 1.svg"
            alt="Niche"
            width={120}
            height={40}
            className="h-9 w-auto"
            priority
          />
        </Link>

        {/* Liens centraux */}
        <nav className="nav-links" aria-label="Navigation principale">
          <Link href={niveauxHref}>Niveaux</Link>
          <Link
            href="/actus"
            aria-current={isActusActive ? "page" : undefined}
          >
            Actus
          </Link>
          <Link href={audioHref}>Audio</Link>
          <Link href={tarifsHref}>Tarifs</Link>
          <Link
            href={espaceHref}
            aria-current={isEspaceActive ? "page" : undefined}
          >
            Mon espace
          </Link>
        </nav>

        {/* Actions droite */}
        <div className="nav-r">
          <button
            type="button"
            className="search-btn"
            onClick={openPalette}
            aria-label="Rechercher (Ctrl+K)"
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            <span className="lbl">Rechercher une actu…</span>
            <kbd>Ctrl K</kbd>
          </button>

          {user ? (
            <>
              {isAdmin && (
                <Link href="/dashboard" className="btn btn-ghost btn-sm">
                  Admin
                </Link>
              )}
              <Link href="/settings" className="btn btn-ghost btn-sm">
                Paramètres
              </Link>
              <Link href="/" className="btn btn-dark btn-sm">
                Mon espace
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="btn btn-ghost btn-sm">
                Se connecter
              </Link>
              <button
                type="button"
                className="btn btn-dark btn-sm"
                onClick={openOnboarding}
              >
                Créer ma veille
              </button>
            </>
          )}

          <button
            type="button"
            className="icon-btn menu-btn"
            onClick={() => setIsMenuOpen((prev) => !prev)}
            aria-expanded={isMenuOpen}
            aria-controls="mnav"
            aria-label={isMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Menu mobile */}
      <nav
        className={`mnav${isMenuOpen ? " show" : ""}`}
        id="mnav"
        aria-label="Menu mobile"
      >
        <Link href={niveauxHref} onClick={() => setIsMenuOpen(false)}>
          Niveaux de lecture
        </Link>
        <Link href="/actus" onClick={() => setIsMenuOpen(false)}>
          Toutes les actus
        </Link>
        <Link href={audioHref} onClick={() => setIsMenuOpen(false)}>
          Version audio
        </Link>
        <Link href={tarifsHref} onClick={() => setIsMenuOpen(false)}>
          Tarifs
        </Link>
        <Link href={espaceHref} onClick={() => setIsMenuOpen(false)}>
          Mon espace
        </Link>
        {user ? (
          <>
            {isAdmin && (
              <Link href="/dashboard" onClick={() => setIsMenuOpen(false)}>
                Dashboard Admin
              </Link>
            )}
            <Link href="/settings" onClick={() => setIsMenuOpen(false)}>
              Paramètres
            </Link>
            <button type="button" onClick={handleSignOut}>
              Déconnexion
            </button>
          </>
        ) : (
          <>
            <Link href="/login" onClick={() => setIsMenuOpen(false)}>
              Se connecter
            </Link>
            <Link href="/signup" onClick={() => setIsMenuOpen(false)}>
              Créer un compte
            </Link>
          </>
        )}
      </nav>
    </header>
  );
}
