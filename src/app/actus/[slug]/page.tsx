"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { notFound, useParams } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Waveform from "@/components/Waveform";
import {
  LV,
  LVK,
  NEWS,
  NEWS_BY_SLUG,
  estimateNewsDuration,
  estimateNewsReadMin,
  formatDuration,
  getDomainStyle,
  getTrackSentences,
  newsToTrack,
  slugifyDomain,
  type LevelKey,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import {
  ArrowRightSvg,
  BookmarkSvg,
  CheckSvg,
  DomainCover,
  PauseSvg,
  PlaySvg,
} from "@/components/DomainCover";

export default function ArticleDetailPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || "";
  const item = NEWS_BY_SLUG[slug];

  const {
    artLv,
    setArtLv,
    levelForDomain,
    setDomainLevel,
    bookmarks,
    toggleBookmark,
    notes,
    setNote,
    player,
    playItem,
    playFromSentence,
    openSheet,
    getTrackRatio,
    toast,
  } = useNiche();

  const initialHashLv = useMemo<LevelKey | null>(() => {
    if (typeof window === "undefined") return null;
    const match = (window.location.hash + window.location.search).match(/lv=([dpe])/);
    return match ? (match[1] as LevelKey) : null;
  }, []);

  if (!item) {
    notFound();
  }

  const lv: LevelKey =
    artLv[item.id] || initialHashLv || levelForDomain(item.domain);
  const d = getDomainStyle(item.domain);
  const articleLevel = item[lv];
  const rank = LV[lv].rank;
  const nextLv = LVK[rank] || null;
  const track = useMemo(() => newsToTrack(item), [item]);
  const { sentences } = useMemo(
    () => getTrackSentences(track, lv),
    [track, lv]
  );

  const isThisPlaying =
    player.id === item.id && player.playing && player.lv === lv;
  const isSynced = player.id === item.id && player.lv === lv;
  const dur = estimateNewsDuration(item, lv);
  const ratio = player.id === item.id ? getTrackRatio() : 0;
  const saved = bookmarks.has(item.id);
  const noteEntry = notes[item.id];

  const related = useMemo(() => {
    return NEWS.filter((x) => x.id !== item.id)
      .sort(
        (x, y) =>
          Number(y.domain === item.domain) - Number(x.domain === item.domain)
      )
      .slice(0, 3);
  }, [item.domain, item.id]);

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(
        () => toast("Lien copié"),
        () => toast("Copiez l’adresse depuis la barre du navigateur")
      );
    }
  };

  const renderSentencesInBlock = (bi: number, isTitle = false) => {
    const blockSents = sentences
      .map((s, idx) => ({ s, idx }))
      .filter((x) => x.s.bi === bi);
    return blockSents.map(({ s, idx }) => {
      const isOn =
        isSynced &&
        idx === player.si &&
        (player.playing || player.frac > 0 || player.si > 0);
      const isPast = isSynced && idx < player.si;
      const text =
        isTitle && !/[.?!]$/.test(item.title) ? s.x.replace(/\.$/, "") : s.x;
      return (
        <React.Fragment key={idx}>
          <span
            className={`s${isOn ? " on" : isPast ? " past" : ""}`}
            onClick={() => playFromSentence(item.id, lv, idx)}
          >
            {text}
          </span>{" "}
        </React.Fragment>
      );
    });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main id="view-article">
        <div className="wrap art-wrap">
          <article className="art">
            <nav className="crumb" aria-label="Fil d'Ariane">
              <Link href="/">Accueil</Link>
              <span>/</span>
              <Link href="/actus">Actus</Link>
              <span>/</span>
              <Link href={`/niches/${slugifyDomain(item.domain)}`}>
                {item.domain}
              </Link>
            </nav>

            <h1>{renderSentencesInBlock(0, true)}</h1>

            <div className="art-lv">
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  flexWrap: "wrap",
                }}
              >
                <span className="tag" style={{ background: d.soft }}>
                  <span className="dot" style={{ background: d.color }} />
                  {item.domain}
                </span>
                <span className="time">
                  {estimateNewsReadMin(item, lv)} min de lecture ·{" "}
                  {formatDuration(dur)} d&apos;écoute
                </span>
              </div>
              <div className="seg" role="group" aria-label="Niveau de lecture">
                {LVK.map((k) => (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={k === lv}
                    onClick={() => setArtLv(item.id, k)}
                  >
                    {LV[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="chapo">{renderSentencesInBlock(1)}</p>

              <div className="player-card">
                <div className="top">
                  <button
                    type="button"
                    className={`play g lg${isThisPlaying ? " on" : ""}`}
                    aria-label={`${isThisPlaying ? "Pause" : "Écouter"} : ${item.title}`}
                    onClick={() => playItem(item.id, lv)}
                  >
                    {isThisPlaying ? (
                      <PauseSvg size={20} />
                    ) : (
                      <PlaySvg size={20} />
                    )}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 600, fontSize: 16 }}>
                      Écouter cet article · version {LV[lv].label}
                    </div>
                    <div
                      style={{
                        fontSize: 13,
                        color: "#b9cbc6",
                        marginTop: 2,
                      }}
                    >
                      Le texte se surligne pendant l&apos;écoute ·{" "}
                      <span>
                        {player.id === item.id
                          ? `${formatDuration(ratio * dur)} / `
                          : ""}
                        {formatDuration(dur)}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="pl-rate"
                    style={{ height: 40 }}
                    onClick={() => {
                      if (player.id !== item.id) {
                        playItem(item.id, lv);
                      }
                      openSheet("tr");
                    }}
                  >
                    Transcription
                  </button>
                </div>
                <Waveform
                  trackId={item.id}
                  count={80}
                  color="#4ade80"
                  rest="rgba(255,255,255,.2)"
                  levelOverride={lv}
                />
              </div>

              <div className="art-body">
                {articleLevel.paras.map((_p, pi) => (
                  <p key={pi}>{renderSentencesInBlock(2 + pi)}</p>
                ))}
              </div>
            </div>

            <div className="box">
              <h3>
                {lv === "d"
                  ? "Ce qu’il faut retenir"
                  : lv === "p"
                  ? "À faire cette semaine"
                  : "Questions à trancher"}
              </h3>
              <ul>
                {articleLevel.box.map((bItem) => (
                  <li key={bItem}>
                    <CheckSvg color="#16a34a" />
                    {bItem}
                  </li>
                ))}
              </ul>
            </div>

            {nextLv ? (
              <div className="next-lv">
                <div>
                  <b
                    style={{
                      fontFamily: "Outfit, sans-serif",
                      fontSize: 18,
                      color: "var(--dark)",
                    }}
                  >
                    Prêt à aller plus loin ?
                  </b>
                  <div
                    className="muted"
                    style={{ fontSize: 14, marginTop: 2 }}
                  >
                    Relisez cette actu en niveau {LV[nextLv].label}.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-dark btn-sm"
                  onClick={() => setArtLv(item.id, nextLv)}
                >
                  Passer en {LV[nextLv].label} <ArrowRightSvg />
                </button>
              </div>
            ) : (
              <div className="next-lv">
                <div>
                  <b
                    style={{
                      fontFamily: "Outfit, sans-serif",
                      fontSize: 18,
                      color: "var(--dark)",
                    }}
                  >
                    Vous lisez au niveau Expert.
                  </b>
                  <div
                    className="muted"
                    style={{ fontSize: 14, marginTop: 2 }}
                  >
                    Besoin de l’expliquer à un collègue ? La version Découverte
                    est faite pour ça.
                  </div>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setArtLv(item.id, "d")}
                >
                  Version Découverte
                </button>
              </div>
            )}

            <div
              style={{
                marginTop: 32,
                paddingTop: 24,
                borderTop: "1px solid var(--line)",
              }}
            >
              <div className="kicker" style={{ color: "var(--body)" }}>
                Sources vérifiées
              </div>
              <p
                style={{
                  margin: "12px 0 0",
                  color: "var(--muted)",
                  fontSize: 14,
                  lineHeight: 1.7,
                }}
              >
                Synthèse éditoriale Niche — veille {item.domain} · Références
                vérifiées par l’équipe éditoriale.
              </p>
            </div>
          </article>

          <aside className="side">
            <div className="side-card">
              <h3>Actions</h3>
              <div
                style={{
                  display: "flex",
                  gap: 8,
                  marginTop: 12,
                  flexWrap: "wrap",
                }}
              >
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  aria-pressed={saved}
                  onClick={() => toggleBookmark(item.id)}
                >
                  <BookmarkSvg />
                  <span>{saved ? "Sauvegardé" : "Sauvegarder"}</span>
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={handleShare}
                >
                  Copier le lien
                </button>
              </div>
            </div>

            <div className="side-card">
              <h3>Votre niveau en {item.domain}</h3>
              <p
                style={{
                  fontSize: 14,
                  color: "var(--body)",
                  margin: "6px 0 0",
                }}
              >
                Vous lisez en <strong>{LV[lv].label}</strong>. Ce réglage
                s&apos;applique à toute la niche.
              </p>
              <div className="meter" aria-hidden="true">
                {LVK.map((k, i) => (
                  <i key={k} className={i < rank ? "on" : ""} />
                ))}
              </div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  fontSize: 12,
                  color: "var(--muted)",
                  marginTop: 8,
                }}
              >
                <span>Découverte</span>
                <span>Pratique</span>
                <span>Expert</span>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                style={{ marginTop: 14, width: "100%" }}
                onClick={() => setDomainLevel(item.domain, lv)}
              >
                Garder {LV[lv].label} pour cette niche
              </button>
            </div>

            <div className="side-card">
              <h3>Mes notes</h3>
              <label className="sr" htmlFor="artNote">
                Mes notes sur cet article
              </label>
              <textarea
                className="note-ta"
                id="artNote"
                rows={5}
                value={noteEntry?.text || ""}
                onChange={(e) => setNote(item.id, e.target.value)}
                placeholder="Une idée, une action, une question… Vos notes sont rangées dans votre bibliothèque."
              />
              <small
                className="muted"
                style={{ display: "block", marginTop: 6 }}
              >
                {noteEntry?.text
                  ? "Enregistrée · rangée dans votre bibliothèque"
                  : ""}
              </small>
            </div>

            <div className="side-card">
              <h3>À lire aussi</h3>
              {related.map((r) => (
                <Link
                  key={r.id}
                  className="rel"
                  href={`/actus/${r.slug}`}
                >
                  <span className="pl-cover">
                    <DomainCover domain={r.domain} />
                  </span>
                  <span>
                    <small>{r.domain}</small>
                    <b>{r.title}</b>
                  </span>
                </Link>
              ))}
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  );
}
