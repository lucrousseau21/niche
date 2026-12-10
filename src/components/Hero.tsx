"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  LV,
  LVK,
  NEWS,
  NEWS_BY_ID,
  estimateNewsDuration,
  estimateNewsReadMin,
  formatDuration,
  getTrackSentences,
  newsToTrack,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import Waveform from "@/components/Waveform";
import {
  HeadphonesSvg,
  PauseSvg,
  PlaySvg,
  SparkSvg,
} from "@/components/DomainCover";

export default function Hero() {
  const {
    heroLv,
    setHeroLv,
    player,
    playItem,
    playQueue,
    playFromSentence,
    openOnboarding,
    prefs,
    getTrackRatio,
  } = useNiche();

  const heroItem = NEWS_BY_ID.n2;
  const heroTrack = useMemo(() => newsToTrack(heroItem), [heroItem]);
  const { sentences, blocks } = useMemo(
    () => getTrackSentences(heroTrack, heroLv),
    [heroTrack, heroLv]
  );

  const isHeroTrack = player.id === "n2";
  const isHeroPlaying = isHeroTrack && player.playing && player.lv === heroLv;
  const isSyncedLevel = isHeroTrack && player.lv === heroLv;
  const dur = estimateNewsDuration(heroItem, heroLv);
  const ratio = isHeroTrack ? getTrackRatio() : 0;

  const handleListenBrief = () => {
    const ids = NEWS.filter(
      (n) => !prefs.niches.length || prefs.niches.includes(n.domain)
    ).map((n) => n.id);
    playQueue(ids, "Briefing du jour lancé");
  };

  const renderBlock = (bi: number, isTitle = false) => {
    const blockSents = sentences
      .map((s, idx) => ({ s, idx }))
      .filter((x) => x.s.bi === bi);
    return blockSents.map(({ s, idx }) => {
      const isOn =
        isSyncedLevel &&
        idx === player.si &&
        (player.playing || player.frac > 0 || player.si > 0);
      const isPast = isSyncedLevel && idx < player.si;
      const text =
        isTitle && !/[.?!]$/.test(heroItem.title)
          ? s.x.replace(/\.$/, "")
          : s.x;
      return (
        <React.Fragment key={idx}>
          <span
            className={`s${isOn ? " on" : isPast ? " past" : ""}`}
            style={{ cursor: "pointer" }}
            onClick={() => playFromSentence("n2", heroLv, idx)}
          >
            {text}
          </span>{" "}
        </React.Fragment>
      );
    });
  };

  return (
    <section id="top" className="wrap hero">
      <div className="hero-l">
        <a className="badge" href="#audio">
          <b>Nouveau</b>
          Toute votre veille, désormais en audio
        </a>
        <h1>
          Arrêtez de chercher.
          <br />
          Commencez à lire.
          <br />
          <span className="hl">Ou à écouter.</span>
        </h1>
        <p className="hero-p">
          Niche résume l&apos;actualité de vos domaines du digital et la réécrit
          à votre niveau — Découverte, Pratique ou Expert. À lire en 5
          minutes, ou à écouter partout.
        </p>
        <div className="hero-ctas">
          <button
            type="button"
            className="btn btn-dark"
            onClick={openOnboarding}
          >
            Créer ma veille en 30 s
            <SparkSvg size={18} />
          </button>
          <button
            type="button"
            className="btn btn-ghost"
            onClick={handleListenBrief}
          >
            <HeadphonesSvg size={18} />
            Écouter le briefing du jour
          </button>
        </div>
        <div className="proof">
          <div>
            <b>10 000+</b>
            <span>professionnels actifs</span>
          </div>
          <div>
            <b>5 min</b>
            <span>par semaine</span>
          </div>
          <div>
            <b>3</b>
            <span>niveaux de lecture</span>
          </div>
          <div>
            <b>8</b>
            <span>niches du digital</span>
          </div>
        </div>
      </div>

      <div className="hero-r">
        <div className="demo">
          <div className="demo-bar">
            <i />
            <i />
            <i />
            <span>Aperçu · une actu, trois niveaux</span>
          </div>
          <div className="demo-in">
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <span className="tag" style={{ background: "#eafaf0" }}>
                <span className="dot" style={{ background: "#16a34a" }} />
                SEO &amp; GEO
              </span>
              <span className="time">
                Cette semaine · {estimateNewsReadMin(heroItem, heroLv)} min ·{" "}
                {formatDuration(dur)} d&apos;écoute
              </span>
            </div>

            <h2 className="demo-title">{renderBlock(0, true)}</h2>

            <div className="seg" role="group" aria-label="Niveau de lecture">
              {LVK.map((k) => (
                <button
                  key={k}
                  type="button"
                  aria-pressed={k === heroLv}
                  onClick={() => setHeroLv(k)}
                >
                  {LV[k].label}
                </button>
              ))}
            </div>

            <p className="demo-hint">{LV[heroLv].hint}</p>

            <div className="demo-text">
              {blocks.map((b, bi) => {
                if (b.t === "title") return null;
                return (
                  <p key={bi} style={{ margin: "0 0 10px" }}>
                    {renderBlock(bi)}
                  </p>
                );
              })}
            </div>

            <div className="mini">
              <button
                type="button"
                className={`play${isHeroPlaying ? " on" : ""}`}
                aria-label={
                  isHeroPlaying
                    ? `Pause : ${heroItem.title}`
                    : `Écouter : ${heroItem.title}`
                }
                onClick={() => playItem("n2", heroLv)}
              >
                {isHeroPlaying ? <PauseSvg size={16} /> : <PlaySvg size={16} />}
              </button>
              <Waveform
                trackId="n2"
                count={44}
                color="#16a34a"
                rest="#dce5e1"
                levelOverride={heroLv}
              />
              <span className="time">
                {isHeroTrack ? `${formatDuration(ratio * dur)} / ` : ""}
                {formatDuration(dur)}
              </span>
            </div>

            <p
              style={{
                fontSize: 13,
                color: "var(--muted)",
                margin: "12px 0 0",
              }}
            >
              Lancez la lecture puis changez de niveau : l&apos;audio suit, sans
              perdre votre place.{" "}
              <Link href="/actus/assistants-ia-recherche-en-ligne">
                Lire l&apos;article
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
