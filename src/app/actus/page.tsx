"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import NicheNewsCard from "@/components/NicheNewsCard";
import {
  DOMAINS,
  NEWS,
  estimateNewsDuration,
  formatDuration,
  getDomainStyle,
  type LevelKey,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import { HeadphonesSvg } from "@/components/DomainCover";

export default function ActusPage() {
  const { prefs, levelForTrack, playQueue } = useNiche();
  const [domainFilter, setDomainFilter] = useState<string>("Tous");
  const [feedLv, setFeedLv] = useState<"auto" | LevelKey>("auto");

  const chipNames = useMemo(() => {
    const base = ["Tous"];
    if (prefs.onboarded && prefs.niches.length) base.push("Mes niches");
    return [...base, ...DOMAINS.map((d) => d.name)];
  }, [prefs.niches.length, prefs.onboarded]);

  const feedItems = useMemo(() => {
    return NEWS.filter((n) => {
      if (domainFilter === "Tous") return true;
      if (domainFilter === "Mes niches") return prefs.niches.includes(n.domain);
      return n.domain === domainFilter;
    });
  }, [domainFilter, prefs.niches]);

  const feedIds = useMemo(() => feedItems.map((n) => n.id), [feedItems]);

  const resolveLv = (id: string): LevelKey => {
    if (feedLv !== "auto") return feedLv;
    return levelForTrack(id);
  };

  const totalDur = useMemo(() => {
    return feedItems.reduce((acc, item) => {
      const lv = feedLv !== "auto" ? feedLv : levelForTrack(item.id);
      return acc + estimateNewsDuration(item, lv);
    }, 0);
  }, [feedItems, feedLv, levelForTrack]);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main>
        <section className="wrap page-hero">
          <div className="kicker">
            {prefs.onboarded ? "Votre veille personnalisée" : "Toutes les actus"}
          </div>
          <h1>L’actu de vos niches, cette semaine</h1>
          <p className="lead" style={{ maxWidth: 640 }}>
            8 actus, chacune en trois niveaux de lecture et en version audio.
            Filtrez par niche, choisissez votre niveau, ou lancez tout à la
            suite.
          </p>
        </section>

        <section className="wrap" style={{ paddingBottom: 40 }}>
          <div className="feed-bar">
            <div className="chips" role="group" aria-label="Filtrer par niche">
              {chipNames.map((c) => {
                const d =
                  c !== "Tous" && c !== "Mes niches"
                    ? getDomainStyle(c)
                    : null;
                return (
                  <button
                    key={c}
                    type="button"
                    className="chip"
                    aria-pressed={domainFilter === c}
                    onClick={() => setDomainFilter(c)}
                  >
                    {d && (
                      <span
                        className="dot"
                        style={{ background: d.color }}
                      />
                    )}
                    {c}
                  </button>
                );
              })}
            </div>

            <label className="sr" htmlFor="actusLvSelect">
              Niveau d&apos;affichage
            </label>
            <select
              className="select"
              id="actusLvSelect"
              style={{ marginLeft: "auto" }}
              value={feedLv}
              onChange={(e) => setFeedLv(e.target.value as "auto" | LevelKey)}
            >
              <option value="auto">Mes niveaux</option>
              <option value="d">Tout en Découverte</option>
              <option value="p">Tout en Pratique</option>
              <option value="e">Tout en Expert</option>
            </select>

            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() =>
                playQueue(feedIds, `Lecture de ${feedIds.length} actus`)
              }
            >
              <HeadphonesSvg />
              Tout écouter · {formatDuration(totalDur)}
            </button>
          </div>

          <div className="grid-feed">
            {feedItems.length > 0 ? (
              feedItems.map((item) => (
                <NicheNewsCard
                  key={item.id}
                  item={item}
                  levelOverride={resolveLv(item.id)}
                  queue={feedIds}
                />
              ))
            ) : (
              <div className="empty">
                Aucune actu cette semaine pour ce filtre.
              </div>
            )}
          </div>
        </section>

        <section className="wrap" style={{ paddingBottom: 88 }}>
          <div className="kicker">Parcourir par niche</div>
          <div className="grid-dom" style={{ marginTop: 16 }}>
            {DOMAINS.map((d) => (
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
              </Link>
            ))}
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
