"use client";

import React, { useEffect, useMemo } from "react";
import Link from "next/link";
import Waveform from "@/components/Waveform";
import {
  customTextToTrack,
  formatDuration,
  getDomainStyle,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import { BookmarkSvg, PauseSvg, PlaySvg } from "@/components/DomainCover";

function stripMarkdownForSpeech(md: string): string[] {
  return md
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`>#]/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

export function CustomAudioPlayerCard({
  trackId,
  domain,
  title,
  chapo,
  markdownBody,
  href,
}: {
  trackId: string;
  domain: string;
  title: string;
  chapo?: string;
  markdownBody: string;
  href: string;
}) {
  const {
    registerCustomTrack,
    player,
    playItem,
    openSheet,
    getTrackDuration,
    getTrackRatio,
  } = useNiche();

  const track = useMemo(
    () =>
      customTextToTrack({
        id: trackId,
        domain,
        title,
        chapo,
        paragraphs: stripMarkdownForSpeech(markdownBody),
        href,
      }),
    [trackId, domain, title, chapo, markdownBody, href]
  );

  useEffect(() => {
    registerCustomTrack(track);
  }, [registerCustomTrack, track]);

  const isPlaying = player.id === trackId && player.playing;
  const dur = getTrackDuration(trackId, "p");
  const ratio = player.id === trackId ? getTrackRatio() : 0;

  return (
    <div className="player-card">
      <div className="top">
        <button
          type="button"
          className={`play g lg${isPlaying ? " on" : ""}`}
          aria-label={`${isPlaying ? "Pause" : "Écouter"} : ${title}`}
          onClick={() => {
            registerCustomTrack(track);
            playItem(trackId, "p");
          }}
        >
          {isPlaying ? <PauseSvg size={20} /> : <PlaySvg size={20} />}
        </button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: 16 }}>
            Écouter cette veille en audio
          </div>
          <div style={{ fontSize: 13, color: "#b9cbc6", marginTop: 2 }}>
            Synthèse vocale ·{" "}
            <span>
              {player.id === trackId ? `${formatDuration(ratio * dur)} / ` : ""}
              {formatDuration(dur)}
            </span>
          </div>
        </div>
        <button
          type="button"
          className="pl-rate"
          style={{ height: 40 }}
          onClick={() => {
            registerCustomTrack(track);
            if (player.id !== trackId) playItem(trackId, "p");
            openSheet("tr");
          }}
        >
          Transcription
        </button>
      </div>
      <Waveform
        trackId={trackId}
        count={76}
        color="#4ade80"
        rest="rgba(255,255,255,.2)"
        levelOverride="p"
      />
    </div>
  );
}

export function CustomArticleSidebar({
  trackId,
  domain,
  backHref,
  backLabel,
}: {
  trackId: string;
  domain: string;
  backHref: string;
  backLabel: string;
}) {
  const { bookmarks, toggleBookmark, notes, setNote, toast } = useNiche();
  const saved = bookmarks.has(trackId);
  const noteEntry = notes[trackId];
  const d = getDomainStyle(domain);

  const handleShare = () => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).then(
        () => toast("Lien copié"),
        () => toast("Copiez l’adresse depuis la barre du navigateur")
      );
    }
  };

  return (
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
            onClick={() => toggleBookmark(trackId)}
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
        <div style={{ marginTop: 14 }}>
          <Link
            href={backHref}
            style={{ fontSize: 13, fontWeight: 600, color: "var(--dark)" }}
          >
            ← {backLabel}
          </Link>
        </div>
      </div>

      <div className="side-card">
        <span className="tag" style={{ background: d.soft }}>
          <span className="dot" style={{ background: d.color }} />
          {domain}
        </span>
        <p style={{ fontSize: 14, color: "var(--body)", margin: "10px 0 0" }}>
          Veille personnalisée et vérifiée par Niche.
        </p>
      </div>

      <div className="side-card">
        <h3>Mes notes</h3>
        <label className="sr" htmlFor={`note-${trackId}`}>
          Mes notes sur cet article
        </label>
        <textarea
          className="note-ta"
          id={`note-${trackId}`}
          rows={5}
          value={noteEntry?.text || ""}
          onChange={(e) => setNote(trackId, e.target.value)}
          placeholder="Une idée, une action, une question… Vos notes sont enregistrées localement."
        />
        <small className="muted" style={{ display: "block", marginTop: 6 }}>
          {noteEntry?.text ? "Enregistrée" : ""}
        </small>
      </div>
    </aside>
  );
}
