import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getArticleBySlug, getAllArticles } from "@/lib/articles";
import {
  CustomArticleSidebar,
  CustomAudioPlayerCard,
} from "@/components/ArticleAudioSidebar";
import { getDomainStyle } from "@/lib/niche-data";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const articles = getAllArticles();
  return articles.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) {
    return { title: "Article introuvable | Niche." };
  }

  return {
    title: `${article.title} | Niche.`,
    description: article.excerpt,
    openGraph: {
      title: article.title,
      description: article.excerpt,
      url: `https://niche.fr/blog/${slug}`,
      type: "article",
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description: article.excerpt,
    },
  };
}

export default async function BlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const article = getArticleBySlug(slug);

  if (!article) notFound();

  const dateStr = new Date(article.date).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const domainStyle = getDomainStyle(article.category);
  const trackId = `blog-${slug}`;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="view-article">
        <div className="wrap art-wrap">
          <article className="art">
            <nav className="crumb" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span>/</span>
              <Link href="/#features">Fonctionnalités</Link>
              <span>/</span>
              <span>{article.category}</span>
            </nav>

            <h1>{article.title}</h1>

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
                  {article.category}
                </span>
                <span className="time">
                  {dateStr} · {article.readTime}
                </span>
              </div>
              <Link href="/#features" className="btn btn-ghost btn-sm">
                ← Toutes les fonctionnalités
              </Link>
            </div>

            <p className="chapo">{article.excerpt}</p>

            <CustomAudioPlayerCard
              trackId={trackId}
              domain={article.category}
              title={article.title}
              chapo={article.excerpt}
              markdownBody={article.content}
              href={`/blog/${slug}`}
            />

            <div
              className="art-body prose prose-lg max-w-none mt-8
                prose-headings:text-[#1a3d3b] prose-headings:font-bold
                prose-p:text-[#2d3748] prose-p:leading-relaxed
                prose-li:text-[#475569]
                prose-strong:text-[#1a3d3b]
                prose-a:text-[#15803d]"
            >
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {article.content}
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
                Contenu vérifié par l&apos;équipe Niche
              </div>
            </div>
          </article>

          <CustomArticleSidebar
            trackId={trackId}
            domain={article.category}
            backHref="/#features"
            backLabel="Voir toutes les fonctionnalités"
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
