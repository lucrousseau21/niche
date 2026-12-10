"use client";

import React from "react";
import Link from "next/link";
import {
  LV,
  estimateNewsDuration,
  estimateNewsReadMin,
  formatDuration,
  getDomainStyle,
  type LevelKey,
  type NewsItem,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";
import {
  BookmarkSvg,
  DomainCover,
  EqBars,
  LevelBars,
  PlaySvg,
} from "@/components/DomainCover";

export default function NicheNewsCard({
  item,
  levelOverride,
  queue,
}: {
  item: NewsItem;
  levelOverride?: LevelKey;
  queue?: string[];
}) {
  const {
    bookmarks,
    toggleBookmark,
    levelForTrack,
    player,
    playItem,
  } = useNiche();

  const lv = levelOverride || levelForTrack(item.id);
  const d = getDomainStyle(item.domain);
  const isPlaying = player.id === item.id && player.playing;
  const isSaved = bookmarks.has(item.id);

  return (
    <article className={`nf card-h${isPlaying ? " on" : ""}`}>
      <div className="cover">
        <DomainCover domain={item.domain} big />
        <span className="lvl lvl-float">
          <span className="mb" aria-hidden="true">
            <LevelBars rank={LV[lv].rank} on="#1a3d3b" off="#d6dcd9" />
          </span>
          {LV[lv].label}
        </span>
      </div>

      <div className="nf-body">
        <span
          className="tag"
          style={{ background: d.soft, alignSelf: "flex-start" }}
        >
          <span className="dot" style={{ background: d.color }} />
          {item.domain}
        </span>
        <h3>
          <Link href={`/actus/${item.slug}`}>{item.title}</Link>
        </h3>
        <p>{item.summary}</p>
        <div className="nf-foot">
          <span className="sp">
            {estimateNewsReadMin(item, lv)} min ·{" "}
            {formatDuration(estimateNewsDuration(item, lv))}
          </span>
          <button
            type="button"
            className="bm"
            aria-pressed={isSaved}
            aria-label={`Sauvegarder : ${item.title}`}
            onClick={() => toggleBookmark(item.id)}
          >
            <BookmarkSvg />
          </button>
          <button
            type="button"
            className={`pill${isPlaying ? " on" : ""}`}
            aria-label={`${isPlaying ? "Pause" : "Écouter"} : ${item.title}`}
            onClick={() => playItem(item.id, lv, queue)}
          >
            {isPlaying ? (
              <>
                <EqBars />
                En écoute
              </>
            ) : (
              <>
                <PlaySvg size={12} />
                Écouter
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
