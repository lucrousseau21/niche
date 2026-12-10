"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import Hero from "@/components/Hero";
import NicheNewsCard from "@/components/NicheNewsCard";
import Waveform from "@/components/Waveform";
import {
  DOMAINS,
  FAQ_ITEMS,
  FEATURES_LIST,
  LV,
  LVK,
  NEWS,
  NEWS_BY_ID,
  TRENDS,
  estimateNewsDuration,
  formatDuration,
  getDomainStyle,
  getTrackSentences,
  newsToTrack,
  type LevelKey,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import {
  ArrowRightSvg,
  CheckSvg,
  ClockSvg,
  EqBars,
  GridSvg,
  HeadphonesSvg,
  LevelBars,
  PauseSvg,
  PlaySvg,
  SearchSvg,
  SparkSvg,
} from "@/components/DomainCover";

function FeatureIcon({ kind }: { kind: (typeof FEATURES_LIST)[number]["icon"] }) {
  switch (kind) {
    case "spark":
      return <SparkSvg size={18} />;
    case "head":
      return <HeadphonesSvg size={18} />;
    case "grid":
      return <GridSvg size={18} />;
    case "search":
      return <SearchSvg size={18} />;
    case "clock":
      return <ClockSvg size={18} />;
    case "check":
      return <CheckSvg color="currentColor" />;
  }
}

export default function LandingPage() {
  const {
    prefs,
    player,
    playItem,
    playQueue,
    levelForTrack,
    openOnboarding,
    getTrackRatio,
  } = useNiche();

  const [domainFilter, setDomainFilter] = useState<string>("Tous");
  const [feedLv, setFeedLv] = useState<"auto" | LevelKey>("auto");
  const [hoursPerWeek, setHoursPerWeek] = useState<number>(3);

  const heroItem = NEWS_BY_ID.n2;
  const heroTrack = useMemo(() => newsToTrack(heroItem), [heroItem]);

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

  const resolveFeedLevel = (id: string): LevelKey => {
    if (feedLv !== "auto") return feedLv;
    return levelForTrack(id);
  };

  const feedTotalDuration = useMemo(() => {
    return feedItems.reduce((acc, item) => {
      const lv = feedLv !== "auto" ? feedLv : levelForTrack(item.id);
      return acc + estimateNewsDuration(item, lv);
    }, 0);
  }, [feedItems, feedLv, levelForTrack]);

  const playlistIds = ["n2", "n1", "n4", "n6", "n8"];

  const gainHours = Math.max(0, (hoursPerWeek - 5 / 60) * 47);
  const gainDays = String(Math.round((gainHours / 7) * 10) / 10).replace(".", ",");

  const plans = [
    {
      name: "Découverte",
      desc: "Pour tester Niche",
      href: "/signup?plan=Découverte",
      price: "0 €",
      per: "/mois",
      pop: false,
      items: [
        "1 newsletter / semaine",
        "1 niche au choix",
        "1 niveau de lecture",
        "Avec publicités",
      ],
      cta: "Démarrer maintenant",
    },
    {
      name: "Premium",
      desc: "Accès illimité à toutes les fonctionnalités",
      href: "/paiement?plan=Premium&price=5.90€",
      price: "5,90 €",
      per: "/mois",
      pop: true,
      items: [
        "1 newsletter / jour",
        "Niches illimitées",
        "3 niveaux de lecture par niche",
        "Version audio de chaque actu",
        "Base de connaissances",
        "Dashboard complet",
      ],
      cta: "Démarrer maintenant",
    },
    {
      name: "Entreprise",
      desc: "Pour les équipes et les intégrations",
      href: "/contact#entreprise",
      price: "Sur devis",
      per: "",
      pop: false,
      items: [
        "Support prioritaire",
        "Intégrations API",
        "Sécurité avancée",
        "100 % personnalisable",
        "Accompagnement onboarding",
      ],
      cta: "Contactez-nous",
    },
  ];

  return (
    <main id="view-home">
      <Hero />

      {/* TICKER */}
      <div className="ticker" aria-label="Tendances de la semaine">
        <div className="ticker-in">
          {TRENDS.concat(TRENDS).map((t, i) => (
            <span
              key={`${t}-${i}`}
              aria-hidden={i >= TRENDS.length ? true : undefined}
            >
              <b>#</b>
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* TROIS NIVEAUX */}
      <section id="niveaux" className="wrap sec">
        <div className="center">
          <div className="kicker">Une actu, trois lectures</div>
          <h2 className="h2">Lisez à votre niveau. Progressez à votre rythme.</h2>
          <p className="lead">
            Chaque actualité existe en trois versions, réglables niche par niche.
            Expert en SEO mais débutant en retail media ? Niche s&apos;adapte — et
            vous fait monter d&apos;un cran quand vous êtes prêt.
          </p>
        </div>

        <div className="compare">
          {LVK.map((k) => {
            const isPlaying =
              player.id === "n2" && player.playing && player.lv === k;
            const { sentences } = getTrackSentences(heroTrack, k);
            const chapoSentenceIndices = sentences
              .map((s, idx) => ({ s, idx }))
              .filter((x) => x.s.bi === 1);
            const isSynced = player.id === "n2" && player.lv === k;

            return (
              <div key={k} className={`cmp ${k} card-h`}>
                <div className="cmp-h">
                  <h3>{LV[k].label}</h3>
                  <span className="lvbars" aria-hidden="true">
                    <LevelBars
                      rank={LV[k].rank}
                      on={k === "e" ? "#4ade80" : "#16a34a"}
                      off={k === "e" ? "rgba(255,255,255,.2)" : "#d6dcd9"}
                      sizes={[8, 14, 20]}
                    />
                  </span>
                </div>
                <div className="who">{LV[k].who}</div>
                <div className="txt">
                  {chapoSentenceIndices.map(({ s, idx }) => {
                    const isOn =
                      isSynced &&
                      idx === player.si &&
                      (player.playing || player.frac > 0 || player.si > 0);
                    const isPast = isSynced && idx < player.si;
                    return (
                      <React.Fragment key={idx}>
                        <span
                          className={`s${isOn ? " on" : isPast ? " past" : ""}`}
                        >
                          {s.x}
                        </span>{" "}
                      </React.Fragment>
                    );
                  })}
                </div>
                <ul>
                  {LV[k].pts.map((pt) => (
                    <li key={pt}>
                      <CheckSvg color={k === "e" ? "#4ade80" : "#16a34a"} />
                      {pt}
                    </li>
                  ))}
                </ul>
                <div className="act">
                  <button
                    type="button"
                    className={`pill${isPlaying ? " on" : ""}`}
                    onClick={() => playItem("n2", k)}
                  >
                    {isPlaying ? (
                      <>
                        <EqBars />
                        En écoute
                      </>
                    ) : (
                      <>
                        <PlaySvg size={12} />
                        Écouter ·{" "}
                        {formatDuration(estimateNewsDuration(heroItem, k))}
                      </>
                    )}
                  </button>
                  <Link
                    href={`/actus/${heroItem.slug}#lv=${k}`}
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      color: "inherit",
                    }}
                  >
                    Lire en {LV[k].label}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 8 NICHES */}
      <section className="band">
        <div
          className="wrap"
          style={{ paddingTop: 64, paddingBottom: 64 }}
        >
          <div className="sec-head">
            <div>
              <div className="kicker">8 niches du digital</div>
              <h2 className="h2">Suivez ce qui compte pour votre métier</h2>
            </div>
            <p className="lead" style={{ margin: 0, maxWidth: 420 }}>
              Cliquez sur une niche pour voir ses actus de la semaine.
            </p>
          </div>
          <div className="grid-dom">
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
                <span className="arrow">
                  <ArrowRightSvg />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* APERÇU DE LA VEILLE */}
      <section id="veille" className="sand">
        <div className="wrap sec">
          <div className="sec-head">
            <div>
              <div className="kicker">
                {prefs.onboarded
                  ? "Votre veille personnalisée"
                  : "Aperçu de la veille"}
              </div>
              <h2 className="h2">Cette semaine dans vos niches</h2>
            </div>
            <button
              type="button"
              className="btn btn-dark btn-sm"
              onClick={() =>
                playQueue(feedIds, `Lecture de ${feedIds.length} actus`)
              }
            >
              <HeadphonesSvg />
              Tout écouter · {formatDuration(feedTotalDuration)}
            </button>
          </div>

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

            <label className="sr" htmlFor="lvSelect">
              Niveau d&apos;affichage
            </label>
            <select
              className="select"
              id="lvSelect"
              style={{ marginLeft: "auto" }}
              value={feedLv}
              onChange={(e) => setFeedLv(e.target.value as "auto" | LevelKey)}
            >
              <option value="auto">Mes niveaux</option>
              <option value="d">Tout en Découverte</option>
              <option value="p">Tout en Pratique</option>
              <option value="e">Tout en Expert</option>
            </select>
          </div>

          <div className="grid-feed">
            {feedItems.length > 0 ? (
              feedItems.map((item) => (
                <NicheNewsCard
                  key={item.id}
                  item={item}
                  levelOverride={resolveFeedLevel(item.id)}
                  queue={feedIds}
                />
              ))
            ) : (
              <div className="empty">
                Aucune actu cette semaine pour ce filtre.
              </div>
            )}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              flexWrap: "wrap",
              marginTop: 32,
            }}
          >
            <Link className="btn btn-ghost" href="/actus">
              Toutes les actus
            </Link>
            <Link className="btn btn-ghost" href="/app">
              Ouvrir ma bibliothèque
            </Link>
          </div>
        </div>
      </section>

      {/* VERSION AUDIO */}
      <section id="audio" className="audio">
        <div className="wrap sec audio-in">
          <div style={{ flex: "1 1 340px", minWidth: 0 }}>
            <div className="kicker" style={{ color: "var(--green)" }}>
              Version audio
            </div>
            <h2 className="h2">Votre veille dans les oreilles.</h2>
            <p className="lead" style={{ color: "#cfdcd8" }}>
              Chaque actu est lue par une voix de synthèse, à votre niveau. Dans
              les transports, en sport ou entre deux réunions.
            </p>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 12,
                marginTop: 28,
              }}
            >
              <div className="fmt">
                <b>2 min</b>
                <div>
                  <strong>Le Flash</strong>
                  <span>Chaque matin, les titres de vos niches</span>
                </div>
              </div>
              <div className="fmt">
                <b>5 min</b>
                <div>
                  <strong>Le Récap</strong>
                  <span>Chaque semaine, l&apos;essentiel à votre niveau</span>
                </div>
              </div>
              <div className="fmt">
                <b>15 min</b>
                <div>
                  <strong>Le Deep dive</strong>
                  <span>À la demande, un sujet décrypté en profondeur</span>
                </div>
              </div>
            </div>
            <ul className="feat-list">
              <li>
                <CheckSvg color="#4ade80" />
                Transcription synchronisée, phrase par phrase
              </li>
              <li>
                <CheckSvg color="#4ade80" />
                Changement de niveau en pleine écoute
              </li>
              <li>
                <CheckSvg color="#4ade80" />
                File d&apos;attente, vitesse ×0,75 à ×2
              </li>
            </ul>
          </div>

          <div className="lib">
            <div className="lib-head">
              <h3>Bibliothèque audio</h3>
              <span style={{ fontSize: 13, color: "var(--muted)" }}>
                Survolez puis cliquez l&apos;onde pour avancer
              </span>
            </div>
            <div>
              {playlistIds.map((id) => {
                const n = NEWS_BY_ID[id];
                const d = getDomainStyle(n.domain);
                const lv = resolveFeedLevel(id);
                const isPlaying = player.id === id && player.playing;
                const dur = estimateNewsDuration(n, lv);
                const isCur = player.id === id;
                const ratio = isCur ? getTrackRatio() : 0;

                return (
                  <div key={id} className="row">
                    <button
                      type="button"
                      className={`play${isPlaying ? " on" : ""}`}
                      aria-label={`${isPlaying ? "Pause" : "Écouter"} : ${n.title}`}
                      onClick={() => playItem(id, lv, playlistIds)}
                    >
                      {isPlaying ? (
                        <PauseSvg size={16} />
                      ) : (
                        <PlaySvg size={16} />
                      )}
                    </button>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          gap: 10,
                        }}
                      >
                        <div style={{ minWidth: 0 }}>
                          <div className="meta">
                            {n.domain} · {LV[lv].label}
                          </div>
                          <div className="ttl">{n.title}</div>
                        </div>
                        <span className="time">
                          {isCur ? `${formatDuration(ratio * dur)} / ` : ""}
                          {formatDuration(dur)}
                        </span>
                      </div>
                      <Waveform
                        trackId={id}
                        count={56}
                        color={d.color}
                        rest="#dce5e1"
                        queue={playlistIds}
                        levelOverride={lv}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* CALCULATEUR */}
      <section className="wrap sec" style={{ paddingBottom: 40 }}>
        <div className="calc">
          <div className="calc-l">
            <div className="kicker">Calculez votre gain</div>
            <h2
              className="h2"
              style={{ fontSize: "clamp(26px,3vw,36px)" }}
            >
              Combien de temps passez-vous à faire votre veille ?
            </h2>
            <label
              htmlFor="hours"
              style={{
                display: "block",
                marginTop: 20,
                fontWeight: 600,
                color: "var(--dark)",
              }}
            >
              Aujourd&apos;hui :{" "}
              <span>{String(hoursPerWeek).replace(".", ",")} h</span> par semaine
            </label>
            <input
              className="range"
              type="range"
              id="hours"
              min={1}
              max={10}
              step={0.5}
              value={hoursPerWeek}
              onChange={(e) => setHoursPerWeek(parseFloat(e.target.value))}
            />
            <p
              style={{
                fontSize: 13,
                color: "var(--muted)",
                margin: "8px 0 0",
              }}
            >
              Calcul : (temps actuel − 5 min Niche) × 47 semaines travaillées.
              Une journée = 7 h.
            </p>
          </div>
          <div className="calc-r">
            <div className="big dk">
              <b>{Math.round(gainHours)} h</b>
              <span>gagnées par an</span>
            </div>
            <div className="big">
              <b>{gainDays}</b>
              <span>journées de travail</span>
            </div>
          </div>
        </div>
      </section>

      {/* COMMENT ÇA MARCHE */}
      <section
        className="wrap"
        style={{ paddingTop: 48, paddingBottom: 40 }}
      >
        <div className="center">
          <div className="kicker">Comment ça marche</div>
          <h2 className="h2">Prêt en 30 secondes</h2>
        </div>
        <div className="grid-3">
          <div className="step">
            <div className="n">1</div>
            <h3>Choisissez vos niches</h3>
            <p>
              SEO, Social Ads, Data, IA… sélectionnez les domaines qui comptent
              pour votre métier.
            </p>
          </div>
          <div className="step">
            <div className="n">2</div>
            <h3>Réglez votre niveau</h3>
            <p>
              Découverte, Pratique ou Expert, pour chaque niche. Modifiable à
              tout moment.
            </p>
          </div>
          <div className="step">
            <div className="n">3</div>
            <h3>Lisez ou écoutez</h3>
            <p>
              Par email, sur votre espace ou en audio. 5 minutes suffisent.
            </p>
          </div>
        </div>
      </section>

      {/* FONCTIONNALITÉS */}
      <section
        id="features"
        className="wrap"
        style={{ paddingTop: 48, paddingBottom: 88 }}
      >
        <div className="center">
          <div className="kicker">Fonctionnalités</div>
          <h2 className="h2">Une veille intelligente et efficace</h2>
        </div>
        <div className="feats">
          {FEATURES_LIST.map((f) => (
            <Link
              key={f.slug}
              href={`/blog/${f.slug}`}
              className="feat"
              style={{ textDecoration: "none", display: "block" }}
            >
              <div className="feat-ic">
                <FeatureIcon kind={f.icon} />
              </div>
              <h3>{f.title}</h3>
              <p>{f.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* TARIFS */}
      <section id="tarifs" className="band">
        <div className="wrap sec">
          <div className="center">
            <div className="kicker">Tarifs</div>
            <h2 className="h2">Choisissez votre formule</h2>
            <p className="lead">
              Transparence totale. Pas de frais cachés. Annulation en un clic.
            </p>
          </div>

          <div className="plans">
            {plans.map((p) => (
              <div
                key={p.name}
                className={`plan${p.pop ? " pop" : ""}`}
              >
                {p.pop && (
                  <span className="pop-tag">Le plus populaire</span>
                )}
                <div>
                  <h3>{p.name}</h3>
                  <div className="desc">{p.desc}</div>
                </div>
                <div className="price">
                  <b>{p.price}</b>
                  {p.per && <span>{p.per}</span>}
                </div>
                <ul>
                  {p.items.map((it) => (
                    <li key={it}>
                      <CheckSvg color={p.pop ? "#4ade80" : "#16a34a"} />
                      {it}
                    </li>
                  ))}
                </ul>
                <Link className="btn" href={p.href}>
                  {p.cta}
                </Link>
              </div>
            ))}
          </div>

          <p
            style={{
              textAlign: "center",
              fontSize: 14,
              color: "var(--muted)",
              margin: "28px 0 0",
            }}
          >
            Toutes les formules incluent : annulation en 1 clic · garantie
            satisfait ou remboursé 30 jours · support réactif
          </p>
        </div>
      </section>

      {/* FAQ */}
      <section className="wrap sec">
        <div className="center">
          <div className="kicker">Questions fréquentes</div>
          <h2 className="h2">Tout ce qu&apos;il faut savoir</h2>
        </div>
        <div className="faq">
          {FAQ_ITEMS.map((item, idx) => (
            <details key={item.q} open={idx === 0}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA FINAL */}
      <section className="wrap" style={{ paddingBottom: 96 }}>
        <div className="cta">
          <div style={{ flex: "1 1 460px", minWidth: 0 }}>
            <h2 className="h2" style={{ margin: 0 }}>
              Rejoignez 10 000+ professionnels.
            </h2>
            <p className="lead" style={{ color: "#cfdcd8" }}>
              Arrêtez de perdre du temps à chercher. Veillez efficacement avec
              Niche — à lire ou à écouter.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-green"
            onClick={openOnboarding}
          >
            Créer ma veille gratuitement
            <ArrowRightSvg />
          </button>
        </div>
      </section>
    </main>
  );
}
