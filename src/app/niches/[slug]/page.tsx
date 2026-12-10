"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NicheNewsCard from "@/components/NicheNewsCard";
import {
  DOMAINS,
  LV,
  LVK,
  NEWS,
  estimateNewsDuration,
  formatDuration,
  getDomainBySlug,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import { ArrowRightSvg, HeadphonesSvg } from "@/components/DomainCover";

export default function NicheDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const domain = getDomainBySlug(slug);

  const {
    prefs,
    levelForDomain,
    setDomainLevel,
    toggleFollowNiche,
    playQueue,
  } = useNiche();

  const items = useMemo(() => {
    if (!domain) return [];
    return NEWS.filter((n) => n.domain === domain.name);
  }, [domain]);

  if (!domain) {
    notFound();
  }

  const lv = levelForDomain(domain.name);
  const isFollowed = prefs.niches.includes(domain.name);
  const ids = items.map((n) => n.id);
  const totalDur = items.reduce(
    (acc, item) => acc + estimateNewsDuration(item, lv),
    0
  );

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="nicheMain">
        <section
          className="niche-hero"
          style={
            {
              "--c": domain.color,
              "--s": domain.soft,
            } as React.CSSProperties
          }
        >
          <div className="wrap">
            <nav className="crumb" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span>/</span>
              <Link href="/actus">Actus</Link>
              <span>/</span>
              <span>{domain.name}</span>
            </nav>

            <div className="niche-top">
              <div style={{ minWidth: 0, flex: "1 1 420px" }}>
                <h1>
                  <i aria-hidden="true" />
                  {domain.name}
                </h1>
                <p className="lead">
                  {domain.desc}. Chaque actu de cette niche existe en trois
                  niveaux, à lire ou à écouter.
                </p>
                <div className="bstats" style={{ marginTop: 18 }}>
                  <span>
                    {items.length} actu{items.length > 1 ? "s" : ""} cette
                    semaine
                  </span>
                  <span>{formatDuration(totalDur)} d&apos;écoute</span>
                  <span>Niveau {LV[lv].label}</span>
                </div>
              </div>

              <div className="niche-ctl">
                <div
                  className="seg"
                  role="group"
                  aria-label={`Mon niveau en ${domain.name}`}
                >
                  {LVK.map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={k === lv}
                      onClick={() => setDomainLevel(domain.name, k)}
                    >
                      {LV[k].label}
                    </button>
                  ))}
                </div>
                <div
                  style={{
                    display: "flex",
                    gap: 12,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <label
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      fontSize: 14,
                      fontWeight: 600,
                      color: "var(--body)",
                    }}
                  >
                    Suivre cette niche
                    <button
                      type="button"
                      className="switch"
                      role="switch"
                      aria-checked={isFollowed}
                      aria-label={`Suivre ${domain.name}`}
                      onClick={() => toggleFollowNiche(domain.name)}
                    />
                  </label>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => playQueue(ids, `Lecture : ${domain.name}`)}
                  >
                    <HeadphonesSvg /> Tout écouter
                  </button>
                  <Link
                    className="btn btn-ghost btn-sm"
                    href={`/app#bibliotheque/${domain.slug}`}
                  >
                    Voir dans mon classeur
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          className="wrap"
          style={{ paddingTop: 48, paddingBottom: 40 }}
        >
          <h2 className="h2" style={{ fontSize: 28 }}>
            Cette semaine en {domain.name}
          </h2>
          <div className="grid-feed">
            {items.map((item) => (
              <NicheNewsCard key={item.id} item={item} queue={ids} />
            ))}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 88 }}>
          <div className="kicker">Explorer les autres niches</div>
          <div className="grid-dom" style={{ marginTop: 16 }}>
            {DOMAINS.filter((x) => x.slug !== domain.slug).map((d) => (
              <Link
                key={d.slug}
                href={`/niches/${d.slug}`}
                className="dom card-h"
              >
                <span className="dom-ic" style={{ background: d.soft }}>
                  <i style={{ background: d.color }} />
                </span>
                <span>
                  <b>{d.name}</b>
                  <span>{d.desc}</span>
                </span>
                <span className="arrow">
                  <ArrowRightSvg />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
