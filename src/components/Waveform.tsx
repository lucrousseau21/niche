"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  formatDuration,
  waveformHeights,
  type LevelKey,
} from "@/lib/niche-data";
import { useNiche } from "@/components/NicheProvider";

export default function Waveform({
  trackId,
  count = 48,
  color = "#16a34a",
  rest = "#dce5e1",
  queue,
  levelOverride,
  className = "",
}: {
  trackId: string;
  count?: number;
  color?: string;
  rest?: string;
  queue?: string[];
  levelOverride?: LevelKey;
  className?: string;
}) {
  const {
    player,
    getTrackDuration,
    getTrackRatio,
    levelForTrack,
    playFromRatio,
    seekSentence,
    playItem,
  } = useNiche();

  const [hoverRatio, setHoverRatio] = useState<number | null>(null);
  const waveRef = useRef<HTMLDivElement>(null);

  const heights = useMemo(() => waveformHeights(trackId, count), [trackId, count]);
  const isActive = player.id === trackId;
  const isPlaying = isActive && player.playing;
  const prog = isActive ? getTrackRatio() : 0;
  const lv = isActive ? player.lv : levelOverride || levelForTrack(trackId);
  const durSec = getTrackDuration(trackId, lv);

  const computeRatio = (clientX: number) => {
    const el = waveRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    if (!rect.width) return 0;
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  };

  return (
    <div
      ref={waveRef}
      className={`wave${isPlaying ? " on" : ""}${className ? " " + className : ""}`}
      role="slider"
      tabIndex={0}
      aria-label="Position de lecture"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(prog * 100)}
      aria-valuetext={`${Math.round(prog * 100)} %`}
      onClick={(e) => {
        const r = computeRatio(e.clientX);
        playFromRatio(trackId, r, lv, queue);
      }}
      onMouseMove={(e) => {
        setHoverRatio(computeRatio(e.clientX));
      }}
      onMouseLeave={() => setHoverRatio(null)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          playItem(trackId, lv, queue);
        } else if (isActive && e.key === "ArrowRight") {
          e.preventDefault();
          seekSentence(player.si + 1);
        } else if (isActive && e.key === "ArrowLeft") {
          e.preventDefault();
          seekSentence(player.si - 1);
        }
      }}
    >
      {heights.map((h, i) => {
        const pos = (i + 0.5) / count;
        let bg = rest;
        if (pos <= prog) {
          bg = color;
        } else if (hoverRatio != null && pos <= hoverRatio) {
          bg = color.startsWith("#") ? `${color}66` : "rgba(255,255,255,.45)";
        }
        return (
          <span
            key={i}
            className="b"
            style={{
              height: `${Math.round(h * 100)}%`,
              background: bg,
              animationDelay: `${-(i % 7) * 0.13}s`,
            }}
          />
        );
      })}
      {hoverRatio != null && (
        <span className="tip" style={{ left: `${hoverRatio * 100}%`, display: "block" }}>
          {formatDuration((hoverRatio * durSec) / (isActive ? player.rate : 1))}
        </span>
      )}
    </div>
  );
}
