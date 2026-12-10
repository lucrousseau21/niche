import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Mentions légales | Niche.",
  description:
    "Mentions légales de Niche. : éditeur, hébergement, propriété intellectuelle et données personnelles.",
};

export default function MentionsLegales() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="legal" style={{ flex: 1, width: "100%" }}>
        <div className="kicker">Légal</div>
        <h1 style={{ marginTop: 8 }}>Mentions légales – Niche.</h1>
        <p className="muted" style={{ fontSize: 14, marginTop: 8 }}>
          Dernière mise à jour : 08/10/2026
        </p>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>1. Éditeur du site</h2>
          <p>
            Conformément à la loi n° 2004-575 du 21 juin 2004 pour la confiance
            dans l&apos;économie numérique (LCEN), les utilisateurs du site
            Niche., accessible à l&apos;adresse{" "}
            <a href="https://niche-prod.vercel.app/">
              https://niche-prod.vercel.app/
            </a>
            , et de ses services associés (application web, newsletters,
            synthèses audio) sont informés de l&apos;identité des différents
            intervenants.
          </p>
          <p>Le site et le service Niche. sont édités par :</p>
          <dl className="mt-4 grid gap-3 text-[#475569] sm:grid-cols-[minmax(0,1fr)_2fr]">
            <dt className="font-semibold text-[#1a3d3b]">Nom commercial</dt>
            <dd>Niche&amp;Co. (service Niche.)</dd>
            <dt className="font-semibold text-[#1a3d3b]">Forme juridique</dt>
            <dd>Entrepreneur individuel (EI), régime de la micro-entreprise</dd>
            <dt className="font-semibold text-[#1a3d3b]">
              Adresse professionnelle
            </dt>
            <dd>57 rue Pierre Mauroy, 59800 Lille</dd>
            <dt className="font-semibold text-[#1a3d3b]">SIREN</dt>
            <dd>010203040</dd>
            <dt className="font-semibold text-[#1a3d3b]">TVA</dt>
            <dd>TVA non applicable, art. 293 B du CGI</dd>
            <dt className="font-semibold text-[#1a3d3b]">E-mail</dt>
            <dd>
              <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>
            </dd>
          </dl>
          <p>
            Dans les présentes mentions, « Niche&amp;Co. » désigne l&apos;éditeur
            ci-dessus.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>2. Directeur de la publication</h2>
          <p>
            Le directeur de la publication est secret, entrepreneur individuel
            exploitant Niche&amp;Co. Il est joignable à l&apos;adresse{" "}
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>.
          </p>
          <p>
            Il est responsable des contenus éditoriaux diffusés par Niche.
            (site, newsletters et synthèses audio), y compris ceux produits avec
            l&apos;assistance d&apos;outils d&apos;intelligence artificielle.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>3. Hébergement</h2>
          <p>Le site et l&apos;application sont hébergés par :</p>
          <p>
            Vercel Inc. — 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis
            — Téléphone : +1 951-383-6898 —{" "}
            <a href="https://vercel.com" target="_blank" rel="noreferrer">
              vercel.com
            </a>
          </p>
          <p>
            Les données de l&apos;application (comptes, préférences, contenus)
            sont stockées par :
          </p>
          <p>
            Supabase Inc. — San Francisco, Californie, États-Unis —{" "}
            <a href="https://supabase.com" target="_blank" rel="noreferrer">
              supabase.com
            </a>{" "}
            — adresse postale et région d&apos;hébergement des données à
            confirmer.
          </p>
          <p>
            Ces informations seront mises à jour en cas de changement
            d&apos;hébergeur.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>4. Propriété intellectuelle</h2>
          <p>
            La marque Niche, son logo, la charte graphique, l&apos;interface, les
            textes, synthèses, analyses, mises en page, graphiques et contenus
            audio produits par Niche. sont protégés par le Code de la propriété
            intellectuelle. Ils sont la propriété de Niche&amp;Co. ou utilisés
            avec autorisation.
          </p>
          <p>
            Toute reproduction, représentation, adaptation ou diffusion, totale
            ou partielle, sans accord écrit préalable de Niche&amp;Co. est
            interdite, sauf exceptions prévues par la loi.
          </p>
          <p>
            L&apos;abonnement est nominatif et réservé à un usage personnel. Sont
            notamment interdits : la revente ou la rediffusion publique des
            newsletters, le transfert massif par e-mail, et la republication des
            épisodes audio sur une autre plateforme (podcast, réseau social,
            site).
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>
            5. Contenus générés avec l&apos;intelligence artificielle
          </h2>
          <p>
            Niche. utilise des outils d&apos;intelligence artificielle pour
            sélectionner, résumer et mettre en forme l&apos;actualité des niches
            choisies par chaque utilisateur. Cette information est donnée
            conformément au règlement (UE) 2024/1689 sur l&apos;intelligence
            artificielle (AI Act), article 50.
          </p>
          <p>
            <strong>Newsletters et synthèses écrites.</strong> Les synthèses
            sont rédigées à partir de sources sélectionnées, avec
            l&apos;assistance de modèles de langage, puis relues par l&apos;équipe
            éditoriale de Niche. avant diffusion. La responsabilité éditoriale
            en revient au directeur de la publication.
          </p>
          <p>
            <strong>Récapitulatifs audio (fonctionnalité à venir).</strong>{" "}
            Niche. proposera des récapitulatifs audio quotidiens, hebdomadaires
            ou selon d&apos;autres fréquences, construits à partir des niches
            choisies par l&apos;utilisateur. Ces épisodes sont :
          </p>
          <ul style={{ paddingLeft: 20, marginTop: 8 }}>
            <li>
              générés automatiquement à partir des synthèses écrites de Niche. ;
            </li>
            <li>
              lus par une voix de synthèse, qui n&apos;imite la voix d&apos;aucune
              personne réelle ;
            </li>
            <li>
              signalés comme contenus générés par IA au début de chaque épisode
              et dans le lecteur ;
            </li>
            <li>
              accompagnés, dans l&apos;application, de la liste des sources
              utilisées.
            </li>
          </ul>
          <p>
            Malgré ces précautions, un contenu généré par IA peut comporter des
            erreurs, omissions ou approximations. L&apos;utilisateur est invité à
            consulter les sources d&apos;origine avant toute décision.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>
            6. Sources, liens et droits des tiers
          </h2>
          <p>
            Les synthèses de Niche. renvoient vers les contenus d&apos;origine,
            qui restent la propriété de leurs auteurs et éditeurs. Niche. ne
            reproduit pas intégralement ces contenus et en cite systématiquement
            la source.
          </p>
          <p>
            Les liens hypertextes présents sur le site, dans les newsletters ou
            dans les épisodes audio mènent vers des sites tiers. Niche&amp;Co.
            n&apos;exerce aucun contrôle sur ces sites et n&apos;est pas responsable
            de leur contenu.
          </p>
          <p>
            Tout auteur, éditeur ou ayant droit qui s&apos;oppose à l&apos;utilisation
            de ses contenus peut écrire à{" "}
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>. La
            demande sera traitée dans les meilleurs délais et, si elle est
            fondée, le contenu concerné sera retiré.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>7. Limitation de responsabilité</h2>
          <p>
            Les contenus de Niche, écrits comme audio, sont des synthèses à visée
            informative. Ils ne constituent ni un conseil en investissement, ni
            un conseil juridique, ni une incitation à l&apos;achat, notamment pour
            les thématiques finance, crypto-actifs ou droit.
          </p>
          <p>
            Niche&amp;Co. s&apos;efforce de fournir des informations fiables et à
            jour mais ne garantit pas leur exactitude ni leur exhaustivité. Sa
            responsabilité ne saurait être engagée du fait d&apos;erreurs,
            d&apos;omissions, d&apos;interruptions du service ou de l&apos;usage que
            l&apos;utilisateur fait des informations diffusées.
          </p>
          <p>
            Les conditions d&apos;accès et d&apos;abonnement sont détaillées dans
            les{" "}
            <Link href="/CGU">Conditions générales d&apos;utilisation</Link>.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>8. Données personnelles et cookies</h2>
          <p>
            Niche&amp;Co. traite les données personnelles des utilisateurs
            (adresse e-mail, préférences de niches, niveau d&apos;expertise,
            données d&apos;usage des newsletters et des épisodes audio)
            conformément au RGPD et à la loi Informatique et Libertés. Le détail
            des traitements figure dans la{" "}
            <Link href="/conf">Politique de confidentialité</Link>.
          </p>
          <p>
            Chaque utilisateur dispose d&apos;un droit d&apos;accès, de
            rectification, d&apos;effacement, d&apos;opposition et de portabilité de
            ses données, à exercer à l&apos;adresse{" "}
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>. Il
            peut aussi introduire une réclamation auprès de la CNIL (
            <a href="https://www.cnil.fr" target="_blank" rel="noreferrer">
              www.cnil.fr
            </a>
            ).
          </p>
          <p>
            Le site utilise des cookies nécessaires à son fonctionnement et,
            uniquement après consentement, des traceurs Google Analytics de
            mesure d&apos;audience. Les choix peuvent être modifiés à tout moment
            avec le lien « Gérer les cookies » en bas de page.
          </p>
        </section>

        <section className="legal-card">
          <h2 style={{ marginTop: 0 }}>
            9. Médiation, droit applicable et contact
          </h2>
          <p>
            Conformément à l&apos;article L.612-1 du Code de la consommation,
            l&apos;utilisateur consommateur peut recourir gratuitement au
            médiateur de la consommation suivant :{" "}
            <a
              href="https://www.economie.gouv.fr/mediateur/je-saisis-le-mediateur"
              target="_blank"
              rel="noreferrer"
            >
              l&apos;état
            </a>
            . Il doit au préalable avoir adressé une réclamation écrite à{" "}
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>.
          </p>
          <p>
            Les présentes mentions légales sont soumises au droit français. En
            cas de litige, et après tentative de résolution amiable, les
            tribunaux français seront compétents.
          </p>
          <p>
            Pour toute question :{" "}
            <a href="mailto:niche.edito@gmail.com">niche.edito@gmail.com</a>.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
