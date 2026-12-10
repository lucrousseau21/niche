"use client";

import React, {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { parseResume } from "@/lib/parseResume";
import { normalizeRecaps } from "@/lib/recap";
import {
  fetchMvpSubjectsCatalog,
  fetchUserMvpSubjects,
} from "@/lib/profil-preferences";
import type { RecapWithSubject, UserSubject } from "@/types/subjects";
import {
  DOMAINS,
  LV,
  LVK,
  NEWS,
  NEWS_BY_ID,
  customTextToTrack,
  estimateNewsDuration,
  estimateNewsReadMin,
  formatDuration,
  getDomainStyle,
  normText,
  slugifyDomain,
  type LevelKey,
  type NewsItem,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import Waveform from "@/components/Waveform";
import {
  ArrowRightSvg,
  BookSvg,
  BookmarkSvg,
  ClockSvg,
  DomainCover,
  EqBars,
  GridSvg,
  HeadphonesSvg,
  HomeSvg,
  PauseSvg,
  PenSvg,
  PlaySvg,
  SearchSvg,
} from "@/components/DomainCover";

type AppSub = "bibliotheque" | "aujourdhui" | "niches" | "recherche";
type LibView = "ecrits" | "audios" | "fiches" | "notes";
type LibSort = "ordre" | "duree" | "titre";

const SLUG_TO_DOMAIN: Record<string, string> = Object.fromEntries(
  DOMAINS.map((d) => [d.slug, d.name])
);

const HASH_EVENT = "niche:hash-nav";

function subscribeHash(cb: () => void) {
  window.addEventListener("hashchange", cb);
  window.addEventListener(HASH_EVENT, cb);
  return () => {
    window.removeEventListener("hashchange", cb);
    window.removeEventListener(HASH_EVENT, cb);
  };
}

function getHashSnapshot(): string {
  if (typeof window === "undefined") return "";
  return window.location.hash || "";
}

function getServerHashSnapshot(): string {
  return "";
}

function navigateHash(hash: string) {
  if (typeof window === "undefined") return;
  window.location.hash = hash;
  window.dispatchEvent(new Event(HASH_EVENT));
}

function computeStreakDays(visits: string[]): number {
  const set = new Set(visits);
  let s = 0;
  const d = new Date();
  for (let guard = 0; guard < 65; guard++) {
    const k = d.toISOString().slice(0, 10);
    if (!set.has(k)) break;
    s++;
    d.setDate(d.getDate() - 1);
  }
  return s;
}

export default function DashboardHome({
  user = null,
  subjects: initialSubjects = [],
  defaultSub = "aujourdhui",
}: {
  user?: User | null;
  subjects?: UserSubject[];
  defaultSub?: AppSub;
}) {
  const router = useRouter();
  const supabase = useMemo(() => createBrowserClient(), []);

  const {
    prefs,
    bookmarks,
    notes,
    history,
    visits,
    levelForDomain,
    levelForTrack,
    setDomainLevel,
    toggleFollowNiche,
    toggleBookmark,
    setNote,
    deleteNote,
    player,
    playItem,
    playQueue,
    registerCustomTrack,
    openOnboarding,
    toast,
  } = useNiche();

  // ================= SUPABASE DATA (for logged-in users) =================
  const [subjects, setSubjects] = useState<UserSubject[]>(initialSubjects);
  const [catalogSubjects, setCatalogSubjects] = useState<UserSubject[]>([]);
  const [recaps, setRecaps] = useState<RecapWithSubject[]>([]);
  const [loadingRecaps, setLoadingRecaps] = useState<boolean>(Boolean(user));
  const [savingSubjectId, setSavingSubjectId] = useState<number | null>(null);

  const userName =
    user?.user_metadata?.first_name ||
    user?.user_metadata?.full_name?.split(" ")[0] ||
    user?.email?.split("@")[0] ||
    "";

  const subjectIds = useMemo(
    () => subjects.map((s) => s.id_sujet),
    [subjects]
  );

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const loadUserData = async () => {
      const [res, catalog] = await Promise.all([
        fetch("/api/profile/preferences", { cache: "no-store" }),
        fetchMvpSubjectsCatalog(supabase),
      ]);
      if (cancelled) return;
      setCatalogSubjects(catalog);
      if (res.ok) {
        const payload = await res.json();
        setSubjects(payload.subjects ?? []);
      } else {
        const fresh = await fetchUserMvpSubjects(supabase, user.id);
        if (!cancelled) setSubjects(fresh);
      }
    };

    loadUserData();
    return () => {
      cancelled = true;
    };
  }, [supabase, user]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;

    const fetchRecaps = async () => {
      setLoadingRecaps(true);
      if (subjectIds.length === 0) {
        setRecaps([]);
        setLoadingRecaps(false);
        return;
      }

      const { data, error } = await supabase
        .from("recap")
        .select(
          "id_recap, created_at, titre, resume, contenu, id_sujet, sujet(nom)"
        )
        .in("id_sujet", subjectIds)
        .order("created_at", { ascending: false });

      if (cancelled) return;
      if (error) {
        console.error("Erreur chargement recaps:", JSON.stringify(error, null, 2));
        setRecaps([]);
      } else {
        const normalized = normalizeRecaps(data || []);
        setRecaps(normalized);
        normalized.forEach((r) => {
          const dom = r.sujet?.nom ?? "Veille";
          const bullets = parseResume(r.resume);
          registerCustomTrack(
            customTextToTrack({
              id: `recap-${r.id_recap}`,
              domain: dom,
              title: r.titre || "Sans titre",
              chapo: bullets.join(" "),
              paragraphs: (r.contenu || "").split(/\n{2,}/),
              href: `/newsletter/${r.id_recap}`,
            })
          );
        });
      }
      setLoadingRecaps(false);
    };

    fetchRecaps();
    return () => {
      cancelled = true;
    };
  }, [registerCustomTrack, subjectIds, supabase, user]);

  const handleToggleSupabaseSubject = async (idSujet: number) => {
    if (!user || savingSubjectId !== null) return;
    const exists = subjectIds.includes(idSujet);
    const nextIds = exists
      ? subjectIds.filter((id) => id !== idSujet)
      : [...subjectIds, idSujet];
    if (nextIds.length === 0) {
      toast("Sélectionnez au moins une niche.");
      return;
    }

    setSavingSubjectId(idSujet);
    try {
      const res = await fetch("/api/profile/preferences", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subjectIds: nextIds }),
      });
      const payload = await res.json();
      if (!res.ok) {
        toast(payload.error ?? "Erreur lors de la sauvegarde");
      } else {
        const updated = catalogSubjects.filter((s) =>
          (payload.subjectIds as number[]).includes(s.id_sujet)
        );
        setSubjects(updated);
        toast("Niches mises à jour");
      }
    } catch {
      toast("Erreur réseau lors de la sauvegarde");
    } finally {
      setSavingSubjectId(null);
    }
  };

  const handleLogout = async () => {
    if (user) {
      await supabase.auth.signOut();
      router.refresh();
    }
    router.push("/");
  };

  // ================= ROUTING VIA HASH =================
  const rawHash = useSyncExternalStore(
    subscribeHash,
    getHashSnapshot,
    getServerHashSnapshot
  );

  const route = useMemo(() => {
    const parts = rawHash.replace(/^#/, "").split("/");
    const sub: AppSub = (
      ["bibliotheque", "aujourdhui", "niches", "recherche"] as const
    ).includes(parts[0] as AppSub)
      ? (parts[0] as AppSub)
      : defaultSub;
    return { sub, arg: parts[1] || "" };
  }, [defaultSub, rawHash]);

  // ================= LIBRARY STATE =================
  const [libView, setLibView] = useState<LibView>("ecrits");
  const [libQ, setLibQ] = useState("");
  const [libSort, setLibSort] = useState<LibSort>("ordre");
  const [ficheLvMap, setFicheLvMap] = useState<Record<string, LevelKey>>({});
  const [kbQuery, setKbQuery] = useState("");

  const activeLibView: LibView =
    route.sub === "bibliotheque" && route.arg === "notes" ? "notes" : libView;

  const libTab = useMemo(() => {
    const arg = route.arg;
    if (arg === "sauvegardes") return "saved";
    if (arg === "historique") return "history";
    if (arg === "notes") return "notes";
    return SLUG_TO_DOMAIN[arg] || "all";
  }, [route.arg]);

  const libBaseIds = useMemo(() => {
    if (libTab === "all") return NEWS.map((n) => n.id);
    if (libTab === "saved")
      return [...bookmarks].filter((id) => Boolean(NEWS_BY_ID[id]));
    if (libTab === "history")
      return history.map((h) => h.id).filter((id) => Boolean(NEWS_BY_ID[id]));
    if (libTab === "notes")
      return Object.keys(notes).filter((id) => Boolean(NEWS_BY_ID[id]));
    return NEWS.filter((n) => n.domain === libTab).map((n) => n.id);
  }, [bookmarks, history, libTab, notes]);

  const libIds = useMemo(() => {
    let ids = [...libBaseIds];
    const q = normText(libQ.trim());
    if (q) {
      ids = ids.filter((id) => {
        const n = NEWS_BY_ID[id];
        if (!n) return false;
        const haystack = [
          n.title,
          n.summary,
          n.domain,
          notes[id]?.text || "",
          ...LVK.flatMap((k) => [n[k].chapo, ...n[k].paras, ...n[k].box]),
        ].join(" ");
        return normText(haystack).includes(q);
      });
    }
    if (libSort === "duree") {
      ids.sort(
        (a, b) =>
          estimateNewsDuration(NEWS_BY_ID[a], levelForTrack(a)) -
          estimateNewsDuration(NEWS_BY_ID[b], levelForTrack(b))
      );
    } else if (libSort === "titre") {
      ids.sort((a, b) =>
        NEWS_BY_ID[a].title.localeCompare(NEWS_BY_ID[b].title, "fr")
      );
    }
    return ids;
  }, [levelForTrack, libBaseIds, libQ, libSort, notes]);

  // ================= MY BRIEFING IDS =================
  const myEditorialIds = useMemo(() => {
    if (prefs.niches.length) {
      const matched = NEWS.filter((n) => prefs.niches.includes(n.domain)).map(
        (n) => n.id
      );
      if (matched.length) return matched;
    }
    return NEWS.map((n) => n.id);
  }, [prefs.niches]);

  const myTotalDuration = useMemo(
    () =>
      myEditorialIds.reduce(
        (acc, id) => acc + estimateNewsDuration(NEWS_BY_ID[id], levelForTrack(id)),
        0
      ),
    [levelForTrack, myEditorialIds]
  );

  const streak = useMemo(() => computeStreakDays(visits), [visits]);

  const todayFormatted = useMemo(
    () =>
      new Date().toLocaleDateString("fr-FR", {
        weekday: "long",
        day: "numeric",
        month: "long",
      }),
    []
  );

  // ================= KB SEARCH =================
  const kbResults = useMemo(() => {
    const nq = normText(kbQuery.trim());
    const out: {
      key: string;
      href: string;
      domain: string;
      badge: string;
      title: string;
      snip: string;
    }[] = [];

    // Real Supabase recaps first
    recaps.forEach((r) => {
      const dom = r.sujet?.nom ?? "Veille";
      const text = [r.titre, r.resume, r.contenu].filter(Boolean).join(" ");
      if (!nq || normText(text + " " + dom).includes(nq)) {
        const bullets = parseResume(r.resume);
        const snip = bullets[0] || (r.contenu || "").slice(0, 160);
        out.push({
          key: `recap-${r.id_recap}`,
          href: `/newsletter/${r.id_recap}`,
          domain: dom,
          badge: `${dom} · Veille`,
          title: r.titre || "Sans titre",
          snip,
        });
      }
    });

    // Editorial news across 3 levels
    NEWS.forEach((n) => {
      LVK.forEach((k) => {
        if (!nq && k !== levelForDomain(n.domain)) return;
        const text = [n[k].chapo, ...n[k].paras, ...n[k].box].join(" ");
        if (!nq || normText(`${n.title} ${text} ${n.domain}`).includes(nq)) {
          let snip = n[k].chapo;
          if (nq) {
            const idx = normText(text).indexOf(nq);
            if (idx >= 0) {
              snip =
                (idx > 60 ? "…" : "") +
                text.slice(Math.max(0, idx - 60), idx + 140) +
                "…";
            }
          }
          out.push({
            key: `${n.id}-${k}`,
            href: `/actus/${n.slug}#lv=${k}`,
            domain: n.domain,
            badge: `${n.domain} · ${LV[k].label}`,
            title: n.title,
            snip,
          });
        }
      });
    });

    return out.slice(0, 24);
  }, [kbQuery, levelForDomain, recaps]);

  const highlightSearch = useCallback((text: string, q: string) => {
    const tq = q.trim();
    const nq = normText(tq);
    if (!nq) return text;
    const idx = normText(text).indexOf(nq);
    if (idx < 0) return text;
    return (
      <>
        {text.slice(0, idx)}
        <mark>{text.slice(idx, idx + tq.length)}</mark>
        {text.slice(idx + tq.length)}
      </>
    );
  }, []);

  // ================= NAV ITEMS =================
  const navItems: {
    id: AppSub;
    label: string;
    count?: number;
    icon: React.ReactNode;
  }[] = [
    {
      id: "bibliotheque",
      label: "Bibliothèque",
      count: NEWS.length + recaps.length,
      icon: <BookSvg size={18} />,
    },
    { id: "aujourdhui", label: "Aujourd’hui", icon: <HomeSvg size={18} /> },
    { id: "niches", label: "Mes niches", icon: <GridSvg size={18} /> },
    {
      id: "recherche",
      label: "Base de connaissances",
      icon: <SearchSvg size={18} />,
    },
  ];

  // ================= LIBRARY RENDER HELPERS =================
  const binderTabs = useMemo(() => {
    return [
      { k: "", label: "Tout", c: "#1a3d3b", n: NEWS.length, dot: undefined, ic: undefined },
      ...DOMAINS.map((x) => ({
        k: x.slug,
        label: x.name,
        c: x.color,
        n: NEWS.filter((y) => y.domain === x.name).length,
        dot: x.color,
        ic: undefined,
      })),
      {
        k: "sauvegardes",
        label: "Sauvegardés",
        c: "#94a3b8",
        n: bookmarks.size,
        dot: undefined,
        ic: <BookmarkSvg />,
      },
      {
        k: "notes",
        label: "Mes notes",
        c: "#d97706",
        n: Object.keys(notes).length,
        dot: undefined,
        ic: <PenSvg />,
      },
      {
        k: "historique",
        label: "Historique",
        c: "#94a3b8",
        n: history.length,
        dot: undefined,
        ic: <ClockSvg size={15} />,
      },
    ];
  }, [bookmarks.size, history.length, notes]);

  const currentTabSlug =
    DOMAINS.some((d) => d.name === libTab)
      ? slugifyDomain(libTab)
      : ["sauvegardes", "historique", "notes"].includes(route.arg)
      ? route.arg
      : "";

  const currentTabMeta =
    binderTabs.find((t) => t.k === currentTabSlug) || binderTabs[0];
  const isDomainTab = DOMAINS.some((d) => d.name === libTab);
  const currentDomainObj = isDomainTab ? getDomainStyle(libTab) : null;

  const binderTotalDur = libBaseIds.reduce(
    (acc, id) => acc + estimateNewsDuration(NEWS_BY_ID[id], levelForTrack(id)),
    0
  );
  const binderNotesCount = libBaseIds.filter((id) => Boolean(notes[id])).length;

  const binderTitle = currentDomainObj
    ? currentDomainObj.name
    : libTab === "saved"
    ? "Sauvegardés"
    : libTab === "history"
    ? "Historique d’écoute"
    : libTab === "notes"
    ? "Mes notes"
    : "Toute ma bibliothèque";

  const binderDesc = currentDomainObj
    ? currentDomainObj.desc
    : libTab === "saved"
    ? "Les actus que vous avez mises de côté."
    : libTab === "history"
    ? "Les actus écoutées jusqu’au bout."
    : libTab === "notes"
    ? "Vos notes personnelles, rangées par actu."
    : `${NEWS.length} actus dans ${DOMAINS.length} intercalaires, chacune en 3 niveaux, à lire ou à écouter.`;

  const renderLibCard = (id: string) => {
    const n: NewsItem = NEWS_BY_ID[id];
    const d = getDomainStyle(n.domain);
    const lv = levelForTrack(id);
    const isPlaying = player.id === id && player.playing;
    const isSaved = bookmarks.has(id);

    return (
      <article
        key={id}
        className={`lcard${isPlaying ? " on" : ""}`}
        style={{ "--c": d.color } as React.CSSProperties}
      >
        <div className="lcard-top">
          <span className="tag" style={{ background: d.soft }}>
            <span className="dot" style={{ background: d.color }} />
            {n.domain}
          </span>
          {notes[id] && (
            <button
              type="button"
              className="note-ind"
              style={{ border: 0, cursor: "pointer" }}
              onClick={() => navigateHash("#bibliotheque/notes")}
            >
              <PenSvg size={12} /> Note
            </button>
          )}
        </div>
        <h3>
          <Link href={`/actus/${n.slug}`}>{n.title}</Link>
        </h3>
        <p>{n.summary}</p>
        <div className="vers" role="group" aria-label="Lire une version">
          {LVK.map((k) => (
            <Link
              key={k}
              className={`ver${k === lv ? " on" : ""}`}
              href={`/actus/${n.slug}#lv=${k}`}
            >
              <b>{LV[k].label}</b>
              <span>
                {estimateNewsReadMin(n, k)} min ·{" "}
                {formatDuration(estimateNewsDuration(n, k))}
              </span>
            </Link>
          ))}
        </div>
        <div className="lcard-f">
          <button
            type="button"
            className="bm"
            aria-pressed={isSaved}
            aria-label={`Sauvegarder : ${n.title}`}
            onClick={() => toggleBookmark(id)}
          >
            <BookmarkSvg />
          </button>
          <button
            type="button"
            className={`pill${isPlaying ? " on" : ""}`}
            onClick={() => playItem(id, lv, libIds)}
          >
            {isPlaying ? (
              <>
                <EqBars />
                En écoute
              </>
            ) : (
              <>
                <PlaySvg size={12} />
                Écouter · {formatDuration(estimateNewsDuration(n, lv))}
              </>
            )}
          </button>
        </div>
      </article>
    );
  };

  return (
    <main id="view-app">
      <div className="app">
        {/* SIDEBAR DESKTOP */}
        <nav className="app-side" aria-label="Mon espace">
          {navItems.map((it) => (
            <button
              key={it.id}
              type="button"
              className="app-nav-btn"
              aria-current={route.sub === it.id ? "page" : undefined}
              onClick={() => {
                navigateHash(`#${it.id}`);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
            >
              {it.icon}
              {it.label}
              {it.count != null && <span className="count">{it.count}</span>}
            </button>
          ))}

          <div
            style={{
              marginTop: "auto",
              padding: 14,
              borderRadius: 14,
              background: "var(--soft)",
            }}
          >
            <b style={{ fontFamily: "Outfit, sans-serif", color: "var(--dark)" }}>
              Premium
            </b>
            <p
              style={{
                fontSize: 13,
                color: "var(--body)",
                margin: "4px 0 10px",
              }}
            >
              Audio, niches illimitées, 3 niveaux.
            </p>
            <Link
              className="btn btn-dark btn-sm"
              href="/pricing"
              style={{ width: "100%" }}
            >
              Voir l’offre
            </Link>
          </div>

          {user && (
            <Link href="/settings" style={{ fontSize: 14 }}>
              Paramètres du compte
            </Link>
          )}
          <button type="button" className="logout" onClick={handleLogout}>
            {user ? "Se déconnecter" : "Retour à l’accueil"}
          </button>
        </nav>

        {/* MAIN CONTENT */}
        <div className="app-main">
          {/* MOBILE NAV */}
          <nav className="app-mnav" aria-label="Mon espace">
            {navItems.map((it) => (
              <button
                key={it.id}
                type="button"
                aria-current={route.sub === it.id ? "page" : undefined}
                onClick={() => navigateHash(`#${it.id}`)}
              >
                {it.icon}
                {it.label}
              </button>
            ))}
          </nav>

          {/* ==================== VUE AUJOURD'HUI ==================== */}
          {route.sub === "aujourdhui" && (
            <>
              <div className="app-h">
                <div>
                  <div className="kicker">{todayFormatted}</div>
                  <h1 style={{ marginTop: 6 }}>
                    Bonjour{userName ? ` ${userName}` : ""}, voici votre
                    briefing.
                  </h1>
                </div>
                <button
                  type="button"
                  className="btn btn-dark"
                  onClick={() =>
                    playQueue(
                      myEditorialIds,
                      `Briefing lancé · ${myEditorialIds.length} actus`
                    )
                  }
                >
                  <HeadphonesSvg /> Écouter mon briefing ·{" "}
                  {formatDuration(myTotalDuration)}
                </button>
              </div>

              {/* Onboarding prompt if guest not onboarded OR logged user has no Supabase subjects */}
              {user && !loadingRecaps && subjects.length === 0 && (
                <div
                  className="panel"
                  style={{
                    padding: "18px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    flexWrap: "wrap",
                    background: "var(--soft)",
                    borderColor: "#c8efd6",
                  }}
                >
                  <div>
                    <b
                      style={{
                        fontFamily: "Outfit, sans-serif",
                        fontSize: 18,
                        color: "var(--dark)",
                      }}
                    >
                      Choisissez vos niches pour afficher vos veilles
                    </b>
                    <div style={{ fontSize: 14, color: "var(--body)" }}>
                      Sélectionnez vos domaines dans « Mes niches » ou dans vos
                      paramètres.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={() => navigateHash("#niches")}
                  >
                    Choisir mes niches
                  </button>
                </div>
              )}

              {!user && !prefs.onboarded && (
                <div
                  className="panel"
                  style={{
                    padding: "18px 20px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: 16,
                    flexWrap: "wrap",
                    background: "var(--soft)",
                    borderColor: "#c8efd6",
                  }}
                >
                  <div>
                    <b
                      style={{
                        fontFamily: "Outfit, sans-serif",
                        fontSize: 18,
                        color: "var(--dark)",
                      }}
                    >
                      Personnalisez votre veille
                    </b>
                    <div style={{ fontSize: 14, color: "var(--body)" }}>
                      Choisissez vos niches et votre niveau en 30 secondes.
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-dark btn-sm"
                    onClick={openOnboarding}
                  >
                    Commencer
                  </button>
                </div>
              )}

              {/* KPIs */}
              <div className="kpis">
                <div className="kpi">
                  <b>{user ? recaps.length : myEditorialIds.length}</b>
                  <span>
                    {user ? "veilles personnalisées" : "actus cette semaine"}
                  </span>
                </div>
                <div className="kpi">
                  <b>
                    {user ? subjects.length : prefs.niches.length || DOMAINS.length}
                  </b>
                  <span>niches suivies</span>
                </div>
                <div className="kpi">
                  <b>{streak} j</b>
                  <span>de visite d&apos;affilée</span>
                  <div className="streak" aria-hidden="true">
                    {Array.from({ length: 7 }, (_, i) => (
                      <i
                        key={i}
                        className={i < Math.min(streak, 7) ? "on" : ""}
                      />
                    ))}
                  </div>
                </div>
                <div className="kpi">
                  <b>{Object.keys(notes).length}</b>
                  <span>notes personnelles</span>
                </div>
              </div>

              {/* REAL SUPABASE RECAPS (when user is signed in) */}
              {user && (
                <div className="panel">
                  <div className="panel-h">
                    <h2>Vos veilles du jour</h2>
                    <span className="muted" style={{ fontSize: 13 }}>
                      {recaps.length} résultat{recaps.length > 1 ? "s" : ""}
                    </span>
                  </div>

                  {loadingRecaps ? (
                    <div
                      style={{
                        padding: 32,
                        textAlign: "center",
                        color: "var(--muted)",
                      }}
                    >
                      Chargement de vos veilles...
                    </div>
                  ) : recaps.length > 0 ? (
                    recaps.map((recap, idx) => {
                      const domainName = recap.sujet?.nom ?? "Veille";
                      const d = getDomainStyle(domainName);
                      const bullets = parseResume(recap.resume);
                      const trackId = `recap-${recap.id_recap}`;
                      const isPlaying =
                        player.id === trackId && player.playing;
                      return (
                        <div
                          key={recap.id_recap ?? `recap-${idx}`}
                          className="lrow"
                          style={{ alignItems: "flex-start" }}
                        >
                          <span className="pl-cover">
                            <DomainCover domain={domainName} />
                          </span>
                          <div className="t" style={{ whiteSpace: "normal" }}>
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: 8,
                                flexWrap: "wrap",
                                marginBottom: 4,
                              }}
                            >
                              <span
                                className="tag"
                                style={{ background: d.soft }}
                              >
                                <span
                                  className="dot"
                                  style={{ background: d.color }}
                                />
                                {domainName}
                              </span>
                              <small>
                                {new Date(recap.created_at).toLocaleDateString(
                                  "fr-FR"
                                )}
                              </small>
                            </div>
                            <Link
                              href={`/newsletter/${recap.id_recap}`}
                              style={{
                                whiteSpace: "normal",
                                fontSize: 16,
                              }}
                            >
                              {recap.titre || "Sans titre"}
                            </Link>
                            {bullets.length > 0 && (
                              <ul
                                style={{
                                  margin: "8px 0 0",
                                  paddingLeft: 18,
                                  fontSize: 14,
                                  color: "var(--body)",
                                }}
                              >
                                {bullets.slice(0, 3).map((b, bi) => (
                                  <li key={bi}>{b}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                          <Link
                            href={`/newsletter/${recap.id_recap}`}
                            className="btn btn-ghost btn-sm"
                          >
                            Lire
                          </Link>
                          <button
                            type="button"
                            className={`play${isPlaying ? " on" : ""}`}
                            aria-label={`Écouter : ${recap.titre || "Veille"}`}
                            onClick={() => playItem(trackId, "p")}
                          >
                            {isPlaying ? (
                              <PauseSvg size={16} />
                            ) : (
                              <PlaySvg size={16} />
                            )}
                          </button>
                        </div>
                      );
                    })
                  ) : (
                    <div
                      style={{
                        padding: 32,
                        textAlign: "center",
                        color: "var(--muted)",
                      }}
                    >
                      {subjects.length > 0
                        ? "Aucune veille pour vos niches pour le moment."
                        : "Sélectionnez vos niches pour commencer."}
                    </div>
                  )}
                </div>
              )}

              {/* EDITORIAL BRIEFING PANEL */}
              <div className="panel">
                <div className="panel-h">
                  <h2>Votre briefing éditorial</h2>
                  <button
                    type="button"
                    style={{
                      fontSize: 14,
                      fontWeight: 600,
                      background: "transparent",
                      border: 0,
                      cursor: "pointer",
                      color: "var(--dark)",
                    }}
                    onClick={() => navigateHash("#bibliotheque")}
                  >
                    Ouvrir la bibliothèque
                  </button>
                </div>
                {myEditorialIds.map((id) => {
                  const n = NEWS_BY_ID[id];
                  const lv = levelForTrack(id);
                  const isPlaying = player.id === id && player.playing;
                  const isSaved = bookmarks.has(id);
                  return (
                    <div key={id} className="lrow">
                      <span className="pl-cover">
                        <DomainCover domain={n.domain} />
                      </span>
                      <div className="t">
                        <Link href={`/actus/${n.slug}`}>{n.title}</Link>
                        <small>
                          {n.domain} · {LV[lv].label} ·{" "}
                          {estimateNewsReadMin(n, lv)} min ·{" "}
                          {formatDuration(estimateNewsDuration(n, lv))}
                        </small>
                      </div>
                      <button
                        type="button"
                        className="bm"
                        aria-pressed={isSaved}
                        aria-label="Sauvegarder"
                        onClick={() => toggleBookmark(id)}
                      >
                        <BookmarkSvg />
                      </button>
                      <button
                        type="button"
                        className={`play${isPlaying ? " on" : ""}`}
                        aria-label={`${isPlaying ? "Pause" : "Écouter"} : ${n.title}`}
                        onClick={() => playItem(id, lv, myEditorialIds)}
                      >
                        {isPlaying ? (
                          <PauseSvg size={16} />
                        ) : (
                          <PlaySvg size={16} />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ==================== VUE BIBLIOTHÈQUE ==================== */}
          {route.sub === "bibliotheque" && (
            <>
              <div className="app-h">
                <div>
                  <div className="kicker">Mon espace</div>
                  <h1 style={{ marginTop: 6 }}>Bibliothèque</h1>
                </div>
                <p
                  className="muted"
                  style={{ margin: 0, maxWidth: 420, fontSize: 14 }}
                >
                  Tout ce que Niche a produit pour vous, rangé par domaine :
                  les écrits dans leurs 3 versions, les audios, les fiches mémo
                  et vos notes.
                </p>
              </div>

              <div
                className="btabs"
                role="tablist"
                aria-label="Intercalaires"
              >
                {binderTabs.map((t) => (
                  <button
                    key={t.k || "all"}
                    type="button"
                    role="tab"
                    className="btab"
                    aria-selected={t.k === currentTabSlug}
                    style={{ "--c": t.c } as React.CSSProperties}
                    onClick={() =>
                      navigateHash(
                        t.k ? `#bibliotheque/${t.k}` : "#bibliotheque"
                      )
                    }
                  >
                    {t.dot ? (
                      <span className="dot" style={{ background: t.dot }} />
                    ) : (
                      t.ic
                    )}
                    {t.label}
                    <span className="ct">{t.n}</span>
                  </button>
                ))}
              </div>

              <section
                className="bpage"
                style={{ "--c": currentTabMeta.c } as React.CSSProperties}
                aria-label={binderTitle}
              >
                <div className="rings" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </div>

                <div className="bhead">
                  <div style={{ minWidth: 0 }}>
                    <h2>
                      {currentDomainObj && <i />}
                      {binderTitle}
                    </h2>
                    <p
                      className="muted"
                      style={{ margin: "6px 0 0", fontSize: 15 }}
                    >
                      {binderDesc}
                    </p>
                    <div className="bstats">
                      <span>
                        {libBaseIds.length} écrit
                        {libBaseIds.length > 1 ? "s" : ""}
                      </span>
                      <span>
                        {libBaseIds.length} audio
                        {libBaseIds.length > 1 ? "s" : ""} ·{" "}
                        {formatDuration(binderTotalDur)}
                      </span>
                      <span>{libBaseIds.length * 3} versions</span>
                      <span>
                        {binderNotesCount} note
                        {binderNotesCount > 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  <div className="bctl">
                    {currentDomainObj && (
                      <>
                        <div
                          className="seg sm"
                          role="group"
                          aria-label={`Mon niveau en ${currentDomainObj.name}`}
                          style={{ minWidth: 250 }}
                        >
                          {LVK.map((k) => (
                            <button
                              key={k}
                              type="button"
                              aria-pressed={
                                k === levelForDomain(currentDomainObj.name)
                              }
                              onClick={() =>
                                setDomainLevel(currentDomainObj.name, k)
                              }
                            >
                              {LV[k].label}
                            </button>
                          ))}
                        </div>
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
                          Suivie
                          <button
                            type="button"
                            className="switch"
                            role="switch"
                            aria-checked={prefs.niches.includes(
                              currentDomainObj.name
                            )}
                            aria-label={`Suivre ${currentDomainObj.name}`}
                            onClick={() =>
                              toggleFollowNiche(currentDomainObj.name)
                            }
                          />
                        </label>
                      </>
                    )}
                    {libBaseIds.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-dark btn-sm"
                        onClick={() =>
                          playQueue(
                            libIds,
                            `Lecture du classeur · ${libIds.length} audios`
                          )
                        }
                      >
                        <HeadphonesSvg /> Tout écouter
                      </button>
                    )}
                  </div>
                </div>

                <div className="btool">
                  <div className="seg" role="group" aria-label="Affichage">
                    {(
                      [
                        ["ecrits", "Écrits"],
                        ["audios", "Audios"],
                        ["fiches", "Fiches mémo"],
                        ["notes", "Notes"],
                      ] as const
                    ).map(([v, label]) => (
                      <button
                        key={v}
                        type="button"
                        aria-pressed={activeLibView === v}
                        onClick={() => setLibView(v)}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                  <label className="lsearch">
                    <SearchSvg />
                    <span className="sr">Rechercher dans ce classeur</span>
                    <input
                      type="search"
                      value={libQ}
                      onChange={(e) => setLibQ(e.target.value)}
                      placeholder={`Rechercher dans ${
                        isDomainTab ? "cet intercalaire" : "le classeur"
                      }…`}
                      autoComplete="off"
                    />
                  </label>
                  <label className="sr" htmlFor="libSort">
                    Trier
                  </label>
                  <select
                    className="select"
                    id="libSort"
                    value={libSort}
                    onChange={(e) => setLibSort(e.target.value as LibSort)}
                  >
                    <option value="ordre">Parution</option>
                    <option value="duree">Plus courtes d’abord</option>
                    <option value="titre">Titre A → Z</option>
                  </select>
                </div>

                <div className="bcontent">
                  {!libIds.length && activeLibView !== "notes" ? (
                    <div className="empty">
                      {libQ
                        ? `Aucun résultat pour « ${libQ} » dans ce classeur.`
                        : libTab === "saved"
                        ? "Rien de sauvegardé pour l’instant. Utilisez l’icône signet sur une actu."
                        : libTab === "history"
                        ? "Les actus que vous écoutez jusqu’au bout apparaîtront ici."
                        : "Cet intercalaire est vide cette semaine."}
                    </div>
                  ) : activeLibView === "ecrits" ? (
                    libTab === "all" && !libQ && libSort === "ordre" ? (
                      DOMAINS.map((d) => {
                        const group = libIds.filter(
                          (id) => NEWS_BY_ID[id].domain === d.name
                        );
                        if (!group.length) return null;
                        return (
                          <React.Fragment key={d.slug}>
                            <h3 className="grp">
                              <span
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 10,
                                }}
                              >
                                <span
                                  className="dot"
                                  style={{
                                    width: 10,
                                    height: 10,
                                    background: d.color,
                                  }}
                                />
                                {d.name}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  navigateHash(`#bibliotheque/${d.slug}`)
                                }
                              >
                                Ouvrir l’intercalaire <ArrowRightSvg />
                              </button>
                            </h3>
                            <div className="lgrid">
                              {group.map(renderLibCard)}
                            </div>
                          </React.Fragment>
                        );
                      })
                    ) : (
                      <div className="lgrid">{libIds.map(renderLibCard)}</div>
                    )
                  ) : activeLibView === "audios" ? (
                    <>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                          flexWrap: "wrap",
                          marginBottom: 6,
                        }}
                      >
                        <span className="muted" style={{ fontSize: 14 }}>
                          {libIds.length} audio
                          {libIds.length > 1 ? "s" : ""} ·{" "}
                          {formatDuration(
                            libIds.reduce(
                              (acc, id) =>
                                acc +
                                estimateNewsDuration(
                                  NEWS_BY_ID[id],
                                  levelForTrack(id)
                                ),
                              0
                            )
                          )}{" "}
                          au total, à votre niveau
                        </span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            playQueue(
                              libIds,
                              `Lecture du classeur · ${libIds.length} audios`
                            )
                          }
                        >
                          <PlaySvg size={12} /> Lire à la suite
                        </button>
                      </div>
                      {libIds.map((id) => {
                        const n = NEWS_BY_ID[id];
                        const d = getDomainStyle(n.domain);
                        const lv = levelForTrack(id);
                        const isPlaying = player.id === id && player.playing;
                        const isSaved = bookmarks.has(id);
                        return (
                          <div
                            key={id}
                            className="row"
                            style={{ borderColor: "var(--line)" }}
                          >
                            <button
                              type="button"
                              className={`play${isPlaying ? " on" : ""}`}
                              onClick={() => playItem(id, lv, libIds)}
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
                                    <span
                                      className="dot"
                                      style={{ background: d.color }}
                                    />{" "}
                                    {n.domain} · {LV[lv].label}
                                  </div>
                                  <div className="ttl">
                                    <Link
                                      href={`/actus/${n.slug}`}
                                      style={{
                                        color: "inherit",
                                        textDecoration: "none",
                                      }}
                                    >
                                      {n.title}
                                    </Link>
                                  </div>
                                </div>
                                <span className="time">
                                  {formatDuration(estimateNewsDuration(n, lv))}
                                </span>
                              </div>
                              <Waveform
                                trackId={id}
                                count={56}
                                color={d.color}
                                rest="#dce5e1"
                                queue={libIds}
                                levelOverride={lv}
                              />
                            </div>
                            <button
                              type="button"
                              className="bm"
                              aria-pressed={isSaved}
                              aria-label="Sauvegarder"
                              onClick={() => toggleBookmark(id)}
                            >
                              <BookmarkSvg />
                            </button>
                          </div>
                        );
                      })}
                    </>
                  ) : activeLibView === "fiches" ? (
                    <>
                      <p
                        className="muted"
                        style={{ fontSize: 14, margin: "0 0 16px" }}
                      >
                        L’essentiel de chaque actu, en une fiche. Changez de
                        niveau sur chaque fiche.
                      </p>
                      <div className="fgrid">
                        {libIds.map((id) => {
                          const n = NEWS_BY_ID[id];
                          const d = getDomainStyle(n.domain);
                          const lv = ficheLvMap[id] || levelForTrack(id);
                          const heading =
                            lv === "d"
                              ? "À retenir"
                              : lv === "p"
                              ? "À faire"
                              : "À trancher";
                          const nt = notes[id];
                          return (
                            <div
                              key={id}
                              className="fiche"
                              style={{ "--c": d.color } as React.CSSProperties}
                            >
                              <div className="fiche-h">
                                <small>
                                  <span
                                    className="dot"
                                    style={{ background: d.color }}
                                  />{" "}
                                  {n.domain}
                                </small>
                                <div
                                  className="seg sm"
                                  role="group"
                                  aria-label="Niveau de la fiche"
                                >
                                  {LVK.map((x) => (
                                    <button
                                      key={x}
                                      type="button"
                                      aria-pressed={x === lv}
                                      onClick={() =>
                                        setFicheLvMap((prev) => ({
                                          ...prev,
                                          [id]: x,
                                        }))
                                      }
                                    >
                                      {LV[x].short}
                                    </button>
                                  ))}
                                </div>
                              </div>
                              <h4>
                                <Link href={`/actus/${n.slug}#lv=${lv}`}>
                                  {n.title}
                                </Link>
                              </h4>
                              <b className="fiche-k">{heading}</b>
                              <ul>
                                {n[lv].box.map((item) => (
                                  <li key={item}>{item}</li>
                                ))}
                              </ul>
                              {nt && (
                                <div className="fiche-note">
                                  <PenSvg size={13} />{" "}
                                  {nt.text.slice(0, 140)}
                                  {nt.text.length > 140 ? "…" : ""}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </>
                  ) : (
                    (() => {
                      const withNotes = libIds
                        .filter((id) => Boolean(notes[id]))
                        .sort((a, b) => notes[b].at - notes[a].at);
                      const others =
                        libTab === "notes"
                          ? []
                          : libIds.filter((id) => !notes[id]);
                      const renderNoteCard = (id: string) => {
                        const n = NEWS_BY_ID[id];
                        const d = getDomainStyle(n.domain);
                        const nt = notes[id];
                        return (
                          <div
                            key={id}
                            className="ncard"
                            style={{ "--c": d.color } as React.CSSProperties}
                          >
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                gap: 10,
                                alignItems: "baseline",
                                flexWrap: "wrap",
                              }}
                            >
                              <Link
                                href={`/actus/${n.slug}`}
                                style={{
                                  fontWeight: 600,
                                  textDecoration: "none",
                                }}
                              >
                                {n.title}
                              </Link>
                              <small className="muted">
                                {n.domain}
                                {nt
                                  ? ` · modifiée le ${new Date(
                                      nt.at
                                    ).toLocaleDateString("fr-FR")}`
                                  : ""}
                              </small>
                            </div>
                            <label className="sr" htmlFor={`note-${id}`}>
                              Note sur {n.title}
                            </label>
                            <textarea
                              className="note-ta"
                              id={`note-${id}`}
                              rows={nt ? 4 : 2}
                              value={nt ? nt.text : ""}
                              onChange={(e) => setNote(id, e.target.value)}
                              placeholder="Ajouter une note : idée, action, question…"
                            />
                            <div
                              style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                marginTop: 6,
                              }}
                            >
                              <small className="muted">
                                {nt ? "Enregistrée automatiquement" : ""}
                              </small>
                              {nt && (
                                <button
                                  type="button"
                                  className="btn btn-ghost btn-sm"
                                  style={{ padding: "6px 12px" }}
                                  onClick={() => deleteNote(id)}
                                >
                                  Supprimer
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      };

                      return (
                        <>
                          {withNotes.length > 0 ? (
                            <div className="fgrid">
                              {withNotes.map(renderNoteCard)}
                            </div>
                          ) : (
                            <div className="empty">
                              Aucune note pour l’instant. Écrivez-en une
                              ci-dessous ou depuis la page d’un article.
                            </div>
                          )}
                          {others.length > 0 && (
                            <>
                              <h3
                                className="grp"
                                style={{ marginTop: 28 }}
                              >
                                Ajouter une note
                              </h3>
                              <div className="fgrid">
                                {others.map(renderNoteCard)}
                              </div>
                            </>
                          )}
                        </>
                      );
                    })()
                  )}
                </div>
              </section>
            </>
          )}

          {/* ==================== VUE MES NICHES ==================== */}
          {route.sub === "niches" && (
            <>
              <div className="app-h">
                <div>
                  <h1>Mes niches</h1>
                  <p className="lead" style={{ marginTop: 6 }}>
                    Suivez une niche et réglez son niveau. Tout se met à jour
                    instantanément.
                  </p>
                </div>
              </div>

              {user && catalogSubjects.length > 0 && (
                <div className="panel">
                  <div className="panel-h">
                    <h2>Vos niches de veille (compte)</h2>
                    <Link
                      href="/settings"
                      style={{ fontSize: 13, fontWeight: 600 }}
                    >
                      Paramètres avancés
                    </Link>
                  </div>
                  {catalogSubjects.map((s) => {
                    const d = getDomainStyle(s.nom);
                    const isSelected = subjectIds.includes(s.id_sujet);
                    return (
                      <div
                        key={s.id_sujet}
                        className="lrow"
                        style={{ flexWrap: "wrap" }}
                      >
                        <span
                          className="dom-ic"
                          style={{ background: d.soft }}
                        >
                          <i style={{ background: d.color }} />
                        </span>
                        <div className="t">
                          <span
                            style={{
                              fontFamily: "Outfit, sans-serif",
                              fontSize: 17,
                              fontWeight: 600,
                              color: "var(--dark)",
                              display: "block",
                            }}
                          >
                            {s.nom}
                          </span>
                          <small>{s.description || d.desc}</small>
                        </div>
                        <button
                          type="button"
                          className="switch"
                          role="switch"
                          disabled={savingSubjectId === s.id_sujet}
                          aria-checked={isSelected}
                          aria-label={`Suivre ${s.nom}`}
                          onClick={() => handleToggleSupabaseSubject(s.id_sujet)}
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="panel">
                <div className="panel-h">
                  <h2>Niveaux de lecture par domaine</h2>
                </div>
                {DOMAINS.map((d) => {
                  const on = prefs.niches.includes(d.name);
                  const lv = levelForDomain(d.name);
                  return (
                    <div
                      key={d.slug}
                      className="lrow"
                      style={{ flexWrap: "wrap" }}
                    >
                      <span
                        className="dom-ic"
                        style={{ background: d.soft }}
                      >
                        <i style={{ background: d.color }} />
                      </span>
                      <div className="t">
                        <button
                          type="button"
                          style={{
                            fontFamily: "Outfit, sans-serif",
                            fontSize: 17,
                            fontWeight: 600,
                            color: "var(--dark)",
                            background: "transparent",
                            border: 0,
                            padding: 0,
                            cursor: "pointer",
                            textAlign: "left",
                          }}
                          onClick={() =>
                            navigateHash(`#bibliotheque/${d.slug}`)
                          }
                        >
                          {d.name}
                        </button>
                        <small>{d.desc}</small>
                      </div>
                      <div
                        className="seg sm"
                        role="group"
                        aria-label={`Niveau ${d.name}`}
                        style={{ minWidth: 260 }}
                      >
                        {LVK.map((k) => (
                          <button
                            key={k}
                            type="button"
                            aria-pressed={k === lv}
                            onClick={() => setDomainLevel(d.name, k)}
                          >
                            {LV[k].label}
                          </button>
                        ))}
                      </div>
                      <button
                        type="button"
                        className="switch"
                        role="switch"
                        aria-checked={on}
                        aria-label={`Suivre ${d.name}`}
                        onClick={() => toggleFollowNiche(d.name)}
                      />
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* ==================== VUE BASE DE CONNAISSANCES ==================== */}
          {route.sub === "recherche" && (
            <>
              <div className="app-h">
                <div>
                  <h1>Base de connaissances</h1>
                  <p className="lead" style={{ marginTop: 6 }}>
                    Recherchez dans toutes vos veilles et actus, à tous les
                    niveaux.
                  </p>
                </div>
              </div>

              <label className="kb-in">
                <SearchSvg />
                <span className="sr">Rechercher</span>
                <input
                  type="search"
                  value={kbQuery}
                  onChange={(e) => setKbQuery(e.target.value)}
                  placeholder="Ex. : consentement, retail media, citation…"
                  autoComplete="off"
                />
              </label>

              <div className="kb-res">
                {kbResults.length > 0 ? (
                  kbResults.map((r) => {
                    const d = getDomainStyle(r.domain);
                    return (
                      <Link key={r.key} className="kb-it" href={r.href}>
                        <span className="tag" style={{ background: d.soft }}>
                          <span
                            className="dot"
                            style={{ background: d.color }}
                          />
                          {r.badge}
                        </span>
                        <b style={{ display: "block", marginTop: 8 }}>
                          {highlightSearch(r.title, kbQuery)}
                        </b>
                        <p>{highlightSearch(r.snip, kbQuery)}</p>
                      </Link>
                    );
                  })
                ) : (
                  <div className="empty">Aucun résultat.</div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
