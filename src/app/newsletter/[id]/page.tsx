import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import {
  CustomArticleSidebar,
  CustomAudioPlayerCard,
} from "@/components/ArticleAudioSidebar";
import { getDomainStyle } from "@/lib/niche-data";

export const dynamic = "force-dynamic";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: recap } = await supabase
    .from("recap")
    .select("titre, sujet(nom)")
    .eq("id_recap", id)
    .single();

  const recapTitle = recap?.titre ?? "Veille";
  const title = `Veille : ${recapTitle} | Niche.`;
  const description = recap?.titre
    ? `Accédez à l’analyse Niche de la veille « ${recap.titre} » et suivez l'actualité stratégique personnalisée.`
    : "Cette veille n'a pas été trouvée.";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `https://niche.fr/newsletter/${id}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
  };
}

export default async function NewsletterPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: recap, error } = await supabase
    .from("recap")
    .select("id_recap, titre, contenu, created_at, sujet(nom)")
    .eq("id_recap", id)
    .single();

  const sujetRaw = recap?.sujet as { nom: string } | { nom: string }[] | null;
  const sujetNom = Array.isArray(sujetRaw)
    ? sujetRaw[0]?.nom ?? null
    : sujetRaw?.nom ?? null;

  if (error || !recap) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="nf404" style={{ flex: 1 }}>
          <div>
            <b>404</b>
            <h1 style={{ fontSize: 32, marginTop: 10 }}>Veille introuvable</h1>
            <p className="lead">
              Impossible de trouver cette veille. Elle a peut-être été
              supprimée.
            </p>
            <div
              style={{
                display: "flex",
                gap: 12,
                justifyContent: "center",
                marginTop: 24,
              }}
            >
              <Link href="/" className="btn btn-dark">
                Retour au tableau de bord
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const dateStr = new Date(recap.created_at).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const domainName = sujetNom || "Veille";
  const domainStyle = getDomainStyle(domainName);
  const trackId = `recap-${recap.id_recap}`;
  const chapo = sujetNom
    ? `Veille ${sujetNom} — points clés et analyse.`
    : "Points clés et analyse pour votre veille stratégique.";

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="view-article">
        <div className="wrap art-wrap">
          <article className="art">
            <nav className="crumb" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span>/</span>
              <Link href="/app">Mon espace</Link>
              <span>/</span>
              <span>{domainName}</span>
            </nav>

            <h1>{recap.titre || "L'essentiel de la semaine"}</h1>

            <div className="art-lv">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span className="tag" style={{ background: domainStyle.soft }}>
                  <span
                    className="dot"
                    style={{ background: domainStyle.color }}
                  />
                  {domainName}
                </span>
                <span className="time">{dateStr}</span>
              </div>
              <Link href="/" className="btn btn-ghost btn-sm">
                ← Retour à mon espace
              </Link>
            </div>

            <p className="chapo">{chapo}</p>

            <CustomAudioPlayerCard
              trackId={trackId}
              domain={domainName}
              title={recap.titre || "L'essentiel de la semaine"}
              chapo={chapo}
              markdownBody={recap.contenu || ""}
              href={`/newsletter/${id}`}
            />

            <div
              className="art-body prose prose-lg max-w-none mt-8
                prose-headings:text-[#1a3d3b] prose-headings:font-bold
                prose-p:text-[#2d3748] prose-p:leading-relaxed
                prose-li:text-[#475569]
                prose-strong:text-[#1a3d3b]
                prose-a:text-[#15803d]"
            >
              <ReactMarkdown>
                {recap.contenu || "Contenu non disponible."}
              </ReactMarkdown>
            </div>

            <div
              style={{
                marginTop: 32,
                paddingTop: 24,
                borderTop: "1px solid var(--line)",
              }}
            >
              <div className="kicker" style={{ color: "var(--body)" }}>
                Source : Veille Niche
              </div>
            </div>
          </article>

          <CustomArticleSidebar
            trackId={trackId}
            domain={domainName}
            backHref="/"
            backLabel="Retour à mon espace"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
