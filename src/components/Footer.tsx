import Link from "next/link";
import Image from "next/image";
import { DOMAINS } from "@/lib/niche-data";
import { CookiePreferencesButton } from "@/components/CookieConsent";

export default function Footer() {
  return (
    <footer className="ft" id="footer">
      <div className="wrap ft-in">
        <div>
          <Link href="/" className="logo" aria-label="Niche, accueil">
            <Image
              src="/images/Logo 1.svg"
              alt="Niche Logo"
              width={110}
              height={36}
              className="h-8 w-auto object-contain"
            />
          </Link>
          <p
            style={{
              fontSize: 14,
              color: "var(--body)",
              margin: "12px 0 0",
              maxWidth: 240,
            }}
          >
            Votre veille digitale, à votre niveau, à lire ou à écouter.
          </p>
        </div>

        <div>
          <h4>Produit</h4>
          <Link href="/#niveaux">Niveaux de lecture</Link>
          <Link href="/#audio">Version audio</Link>
          <Link href="/actus">Toutes les actus</Link>
          <Link href="/app">Mon espace</Link>
          <Link href="/pricing">Tarifs</Link>
        </div>

        <div>
          <h4>Niches</h4>
          {DOMAINS.map((d) => (
            <Link key={d.slug} href={`/niches/${d.slug}`}>
              {d.name}
            </Link>
          ))}
        </div>

        <div>
          <h4>Niche.</h4>
          <Link href="/signup">Créer un compte</Link>
          <Link href="/login">Se connecter</Link>
          <Link href="/about">À propos</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/contact#entreprise">Offre Entreprise</Link>
          <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>
        </div>

        <div>
          <h4>Légal</h4>
          <Link href="/mention">Mentions légales</Link>
          <Link href="/conf">Confidentialité</Link>
          <Link href="/CGU">CGU</Link>
          <CookiePreferencesButton />
        </div>
      </div>

      <div className="wrap ft-bot">
        <span>© {new Date().getFullYear()} Niche.</span>
        <span>Veille stratégique intelligente</span>
      </div>
    </footer>
  );
}
