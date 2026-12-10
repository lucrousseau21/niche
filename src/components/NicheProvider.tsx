"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { createClient as createBrowserClient } from "@/lib/supabase/client";
import { fetchMvpSubjectsCatalog } from "@/lib/profil-preferences";
import {
  DOMAINS,
  LV,
  LVK,
  NEWS,
  NEWS_BY_ID,
  estimateTrackDuration,
  formatDuration,
  getDomainStyle,
  getTrackSentences,
  newsToTrack,
  normText,
  slugifyDomain,
  waveformHeights,
  type LevelKey,
  type PlayableSentence,
  type PlayableTrack,
} from "@/lib/niche-data";
import {
  ArrowRightSvg,
  CheckSvg,
  DomainCover,
  GridSvg,
  HeadphonesSvg,
  PauseSvg,
  PlaySvg,
  SearchSvg,
  SparkSvg,
} from "@/components/DomainCover";

export interface NichePrefs {
  niches: string[];
  levels: Record<string, LevelKey>;
  format: "read" | "listen" | "both";
  rhythm: "quotidien" | "hebdo";
  onboarded: boolean;
}

export interface NoteEntry {
  text: string;
  at: number;
}

export interface HistoryEntry {
  id: string;
  lv: LevelKey;
  at: number;
}

interface StoredState {
  prefs: NichePrefs;
  bookmarks: string[];
  notes: Record<string, NoteEntry>;
  history: HistoryEntry[];
  visits: string[];
  voice: string | null;
}

const DEFAULT_PREFS: NichePrefs = {
  niches: [],
  levels: {},
  format: "both",
  rhythm: "hebdo",
  onboarded: false,
};

const DEFAULT_STORED: StoredState = {
  prefs: DEFAULT_PREFS,
  bookmarks: [],
  notes: {},
  history: [],
  visits: [],
  voice: null,
};

const STORE_EVENT = "niche:store-changed";
const RATES = [1, 1.25, 1.5, 2, 0.75] as const;
const CPS = 14;

let cachedRawKey = "";
let cachedSnapshot: StoredState = DEFAULT_STORED;

let nextToastId = 0;

function readStorageJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem("niche:" + key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorageJson(key: string, value: unknown) {
  try {
    window.localStorage.setItem("niche:" + key, JSON.stringify(value));
    window.dispatchEvent(new Event(STORE_EVENT));
  } catch {
    // ignore quota / unavailable storage
  }
}

function getClientStoreSnapshot(): StoredState {
  if (typeof window === "undefined") return DEFAULT_STORED;
  try {
    const pRaw = window.localStorage.getItem("niche:prefs") || "";
    const bRaw = window.localStorage.getItem("niche:bookmarks") || "";
    const nRaw = window.localStorage.getItem("niche:notes") || "";
    const hRaw = window.localStorage.getItem("niche:history") || "";
    const vRaw = window.localStorage.getItem("niche:visits") || "";
    const voRaw = window.localStorage.getItem("niche:voice") || "";
    const combined = `${pRaw}|${bRaw}|${nRaw}|${hRaw}|${vRaw}|${voRaw}`;
    if (combined === cachedRawKey) return cachedSnapshot;
    cachedRawKey = combined;
    cachedSnapshot = {
      prefs: pRaw ? { ...DEFAULT_PREFS, ...(JSON.parse(pRaw) as Partial<NichePrefs>) } : DEFAULT_PREFS,
      bookmarks: bRaw ? (JSON.parse(bRaw) as string[]) : [],
      notes: nRaw ? (JSON.parse(nRaw) as Record<string, NoteEntry>) : {},
      history: hRaw ? (JSON.parse(hRaw) as HistoryEntry[]) : [],
      visits: vRaw ? (JSON.parse(vRaw) as string[]) : [],
      voice: voRaw ? (JSON.parse(voRaw) as string | null) : null,
    };
    return cachedSnapshot;
  } catch {
    return DEFAULT_STORED;
  }
}

function getServerStoreSnapshot(): StoredState {
  return DEFAULT_STORED;
}

function subscribeStore(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(STORE_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(STORE_EVENT, cb);
  };
}

function voiceScore(v: SpeechSynthesisVoice): number {
  const n = v.name;
  let sc = 0;
  if (/^fr[-_]FR/i.test(v.lang)) sc += 10;
  if (/natural|neural/i.test(n)) sc += 60;
  if (/premium|enhanced|amélior|amelior/i.test(n)) sc += 50;
  if (/online/i.test(n)) sc += 20;
  if (/google/i.test(n)) sc += 30;
  if (!v.localService) sc += 5;
  return sc;
}

function getFrenchVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  return window.speechSynthesis.getVoices().filter((v) => /^fr/i.test(v.lang));
}

export interface PlayerSnapshot {
  id: string | null;
  lv: LevelKey;
  si: number;
  frac: number;
  playing: boolean;
  rateIndex: number;
  rate: number;
  queue: string[];
  qi: number;
  mode: "tts" | "sim";
  voiceName: string | null;
}

interface ToastItem {
  id: number;
  msg: string;
}

interface NicheContextValue {
  prefs: NichePrefs;
  bookmarks: Set<string>;
  notes: Record<string, NoteEntry>;
  history: HistoryEntry[];
  visits: string[];
  heroLv: LevelKey;
  setHeroLv: (lv: LevelKey) => void;
  artLv: Record<string, LevelKey>;
  setArtLv: (id: string, lv: LevelKey) => void;
  levelForDomain: (domain: string) => LevelKey;
  levelForTrack: (id: string) => LevelKey;
  setDomainLevel: (domain: string, lv: LevelKey) => void;
  toggleFollowNiche: (domain: string) => void;
  toggleBookmark: (id: string) => void;
  setNote: (id: string, text: string) => void;
  deleteNote: (id: string) => void;
  player: PlayerSnapshot;
  getTrack: (id: string) => PlayableTrack | null;
  registerCustomTrack: (track: PlayableTrack) => void;
  getTrackDuration: (id: string, lv: LevelKey) => number;
  getTrackRatio: () => number;
  playItem: (id: string, lv?: LevelKey, queue?: string[]) => void;
  playQueue: (ids: string[], label?: string) => void;
  playFromRatio: (id: string, ratio: number, lv?: LevelKey, queue?: string[]) => void;
  playFromSentence: (id: string, lv: LevelKey, si: number, queue?: string[]) => void;
  pause: () => void;
  togglePlay: () => void;
  seekSentence: (si: number) => void;
  seekRatio: (r: number) => void;
  setLevelLive: (lv: LevelKey) => void;
  nextInQueue: () => void;
  cycleRate: () => void;
  closePlayer: () => void;
  sheetOpen: boolean;
  sheetTab: "tr" | "q";
  openSheet: (tab?: "tr" | "q") => void;
  closeSheet: () => void;
  setSheetTab: (tab: "tr" | "q") => void;
  openPalette: () => void;
  closePalette: () => void;
  openOnboarding: () => void;
  closeOnboarding: () => void;
  toast: (msg: string) => void;
}

const NicheContext = createContext<NicheContextValue | null>(null);

export function useNiche(): NicheContextValue {
  const ctx = useContext(NicheContext);
  if (!ctx) {
    throw new Error("useNiche must be used within NicheProvider");
  }
  return ctx;
}

export function NicheProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdminRoute = pathname?.startsWith("/dashboard") ?? false;

  const store = useSyncExternalStore(
    subscribeStore,
    getClientStoreSnapshot,
    getServerStoreSnapshot
  );

  const bookmarks = useMemo(() => new Set(store.bookmarks), [store.bookmarks]);

  const [heroLv, setHeroLvState] = useState<LevelKey>("d");
  const [artLvMap, setArtLvMap] = useState<Record<string, LevelKey>>({});
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const [customTracks, setCustomTracks] = useState<Record<string, PlayableTrack>>({});
  const registerCustomTrack = useCallback((track: PlayableTrack) => {
    setCustomTracks((prev) => {
      const existing = prev[track.id];
      if (
        existing &&
        existing.title === track.title &&
        existing.domain === track.domain
      ) {
        return prev;
      }
      return { ...prev, [track.id]: track };
    });
  }, []);

  const getTrack = useCallback(
    (id: string): PlayableTrack | null => {
      if (customTracks[id]) return customTracks[id];
      const n = NEWS_BY_ID[id];
      return n ? newsToTrack(n) : null;
    },
    [customTracks]
  );

  const toast = useCallback((msg: string) => {
    const id = ++nextToastId;
    setToasts((prev) => [...prev, { id, msg }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2600);
  }, []);

  // Track daily visit once on mount (async microtask / effect without sync setState)
  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10);
    const existing = readStorageJson<string[]>("visits", []);
    if (!existing.includes(today)) {
      const next = [...existing, today].slice(-60);
      writeStorageJson("visits", next);
    }
  }, []);

  const levelForDomain = useCallback(
    (domain: string): LevelKey => {
      return store.prefs.levels[domain] || "p";
    },
    [store.prefs.levels]
  );

  const levelForTrack = useCallback(
    (id: string): LevelKey => {
      if (artLvMap[id]) return artLvMap[id];
      const track = getTrack(id);
      if (!track) return "p";
      return store.prefs.levels[track.domain] || "p";
    },
    [artLvMap, getTrack, store.prefs.levels]
  );

  // ================= AUDIO PLAYER =================
  const [player, setPlayer] = useState<PlayerSnapshot>({
    id: null,
    lv: "p",
    si: 0,
    frac: 0,
    playing: false,
    rateIndex: 0,
    rate: 1,
    queue: [],
    qi: 0,
    mode: "sim",
    voiceName: null,
  });

  const playerRef = useRef(player);
  useEffect(() => {
    playerRef.current = player;
  }, [player]);

  const tokRef = useRef(0);
  const chunkRef = useRef<{ start: number; gotB: boolean; total: number; place: (ci: number) => void } | null>(null);
  const selectedVoiceRef = useRef<SpeechSynthesisVoice | null>(null);
  const [voicesTick, setVoicesTick] = useState(0);

  const pickVoice = useCallback((): SpeechSynthesisVoice | null => {
    const vs = getFrenchVoices();
    if (!vs.length) return null;
    const saved = readStorageJson<string | null>("voice", null);
    const sv = saved ? vs.find((v) => v.name === saved) : null;
    return sv || vs.slice().sort((a, b) => voiceScore(b) - voiceScore(a))[0];
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    selectedVoiceRef.current = pickVoice();
    const synth = window.speechSynthesis;
    const onChange = () => {
      selectedVoiceRef.current = pickVoice();
      setVoicesTick((t) => t + 1);
    };
    synth.addEventListener?.("voiceschanged", onChange);
    return () => {
      synth.removeEventListener?.("voiceschanged", onChange);
      synth.cancel();
    };
  }, [pickVoice]);

  // Body class for bottom player padding
  useEffect(() => {
    if (!isAdminRoute && player.id) {
      document.body.classList.add("has-player");
    } else {
      document.body.classList.remove("has-player");
    }
    return () => document.body.classList.remove("has-player");
  }, [isAdminRoute, player.id]);

  const stopSpeech = useCallback(() => {
    tokRef.current += 1;
    chunkRef.current = null;
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }, []);

  const getSentencesFor = useCallback(
    (id: string, lv: LevelKey): { sentences: PlayableSentence[]; total: number } => {
      const tr = getTrack(id);
      if (!tr) return { sentences: [], total: 0 };
      const res = getTrackSentences(tr, lv);
      return { sentences: res.sentences, total: res.total };
    },
    [getTrack]
  );

  const getTrackDuration = useCallback(
    (id: string, lv: LevelKey): number => {
      const tr = getTrack(id);
      return tr ? estimateTrackDuration(tr, lv) : 0;
    },
    [getTrack]
  );

  const getTrackRatio = useCallback((): number => {
    const p = playerRef.current;
    if (!p.id) return 0;
    const { sentences, total } = getSentencesFor(p.id, p.lv);
    if (!total) return 0;
    const s = sentences[p.si];
    if (!s) return 0;
    return (s.start + s.len * p.frac) / total;
  }, [getSentencesFor]);

  const logHistory = useCallback((id: string, lv: LevelKey) => {
    const curHist = readStorageJson<HistoryEntry[]>("history", []);
    const next = [{ id, lv, at: Date.now() }, ...curHist.filter((h) => h.id !== id)].slice(0, 20);
    writeStorageJson("history", next);
  }, []);

  const speakAtRef = useRef<(id: string, lv: LevelKey, si: number, rate: number) => void>(() => {});

  const finishItem = useCallback(() => {
    const p = playerRef.current;
    if (!p.id) return;
    logHistory(p.id, p.lv);
    if (p.qi < p.queue.length - 1) {
      const nextQi = p.qi + 1;
      const nextId = p.queue[nextQi];
      const nextLv = levelForTrack(nextId);
      const nextTrack = getTrack(nextId);
      setPlayer((prev) => ({
        ...prev,
        id: nextId,
        lv: nextLv,
        si: 0,
        frac: 0,
        qi: nextQi,
        playing: true,
      }));
      if (nextTrack) toast("À suivre : " + nextTrack.title);
      window.setTimeout(() => {
        speakAtRef.current(nextId, nextLv, 0, playerRef.current.rate);
      }, 20);
    } else {
      stopSpeech();
      setPlayer((prev) => ({ ...prev, playing: false, si: 0, frac: 0 }));
    }
  }, [getTrack, levelForTrack, logHistory, stopSpeech, toast]);

  const advanceSentence = useCallback(() => {
    const p = playerRef.current;
    if (!p.id) return;
    const { sentences } = getSentencesFor(p.id, p.lv);
    const nextSi = p.si + 1;
    if (nextSi >= sentences.length) {
      finishItem();
      return;
    }
    setPlayer((prev) => ({ ...prev, si: nextSi, frac: 0 }));
    speakAtRef.current(p.id, p.lv, nextSi, p.rate);
  }, [finishItem, getSentencesFor]);

  const speakAt = useCallback(
    (id: string, lv: LevelKey, si: number, rate: number) => {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const voice = selectedVoiceRef.current || pickVoice();
      if (!voice) {
        setPlayer((prev) => ({ ...prev, mode: "sim", voiceName: null }));
        return;
      }
      const { sentences } = getSentencesFor(id, lv);
      const first = sentences[si];
      if (!first) return;

      const synth = window.speechSynthesis;
      const busy = synth.speaking || synth.pending;
      stopSpeech();
      const tok = tokRef.current;

      let j = si;
      let len = first.len;
      while (
        sentences[j + 1] &&
        sentences[j + 1].bi === first.bi &&
        len + sentences[j + 1].len + 1 <= 260
      ) {
        j++;
        len += sentences[j].len + 1;
      }
      const parts = sentences.slice(si, j + 1);
      const offs: number[] = [];
      let acc = 0;
      parts.forEach((pt) => {
        offs.push(acc);
        acc += pt.len + 1;
      });

      const utter = new SpeechSynthesisUtterance(parts.map((pt) => pt.x).join(" "));
      utter.lang = voice.lang || "fr-FR";
      utter.voice = voice;
      utter.rate = rate;

      const chunk = {
        start: 0,
        gotB: false,
        total: acc,
        place: (ci: number) => {
          let k = 0;
          while (k + 1 < offs.length && offs[k + 1] <= ci) k++;
          const targetSi = si + k;
          const frac = Math.max(0, Math.min(1, (ci - offs[k]) / parts[k].len));
          setPlayer((prev) =>
            prev.id === id ? { ...prev, si: targetSi, frac } : prev
          );
        },
      };
      chunkRef.current = chunk;

      utter.onstart = () => {
        if (tok === tokRef.current) chunk.start = performance.now();
      };
      utter.onboundary = (e) => {
        if (tok !== tokRef.current) return;
        chunk.gotB = true;
        chunk.place(e.charIndex || 0);
      };
      utter.onend = () => {
        if (tok !== tokRef.current) return;
        setPlayer((prev) => ({ ...prev, si: j, frac: 1 }));
        advanceSentence();
      };
      utter.onerror = (e) => {
        if (tok !== tokRef.current || e.error === "interrupted" || e.error === "canceled") {
          return;
        }
        setPlayer((prev) => ({ ...prev, mode: "sim" }));
      };

      setPlayer((prev) => ({ ...prev, mode: "tts", voiceName: voice.name }));
      if (busy) {
        window.setTimeout(() => {
          if (tok === tokRef.current && playerRef.current.playing) synth.speak(utter);
        }, 60);
      } else {
        synth.speak(utter);
      }
    },
    [advanceSentence, getSentencesFor, pickVoice, stopSpeech]
  );

  useEffect(() => {
    speakAtRef.current = speakAt;
  }, [speakAt]);

  // Timer loop for simulated playback or boundary estimation
  useEffect(() => {
    if (!player.playing) return;
    let lastT = performance.now();
    const timer = window.setInterval(() => {
      const now = performance.now();
      const dt = (now - lastT) / 1000;
      lastT = now;
      const p = playerRef.current;
      if (!p.playing || !p.id) return;

      if (p.mode === "sim") {
        const { sentences } = getSentencesFor(p.id, p.lv);
        const s = sentences[p.si];
        if (!s) return;
        const nextFrac = p.frac + (dt * CPS * p.rate) / s.len;
        if (nextFrac >= 1) {
          advanceSentence();
        } else {
          setPlayer((prev) => ({ ...prev, frac: nextFrac }));
        }
      } else if (chunkRef.current && chunkRef.current.start && !chunkRef.current.gotB) {
        const est = ((now - chunkRef.current.start) / 1000) * CPS * p.rate;
        chunkRef.current.place(Math.min(est, chunkRef.current.total - 2));
      }
    }, 120);
    return () => window.clearInterval(timer);
  }, [player.playing, advanceSentence, getSentencesFor]);

  const pause = useCallback(() => {
    stopSpeech();
    setPlayer((prev) => ({ ...prev, playing: false }));
  }, [stopSpeech]);

  const startPlayback = useCallback(
    (id: string, lv: LevelKey, si: number, queue: string[], qi: number) => {
      const voice = selectedVoiceRef.current || pickVoice();
      selectedVoiceRef.current = voice;
      const mode: "tts" | "sim" = voice ? "tts" : "sim";
      const rate = playerRef.current.rate;
      setPlayer((prev) => ({
        ...prev,
        id,
        lv,
        si,
        frac: 0,
        playing: true,
        queue,
        qi,
        mode,
        voiceName: voice ? voice.name : null,
      }));
      if (mode === "tts") {
        window.setTimeout(() => speakAt(id, lv, si, rate), 10);
      }
    },
    [pickVoice, speakAt]
  );

  const setLevelLive = useCallback(
    (lv: LevelKey) => {
      const p = playerRef.current;
      if (!p.id || lv === p.lv) return;
      const r = getTrackRatio();
      const wasPlaying = p.playing;
      stopSpeech();
      const { sentences, total } = getSentencesFor(p.id, lv);
      const target = r * total;
      const idx = sentences.findIndex((s) => s.start + s.len > target);
      const nextSi = Math.max(0, idx);
      setPlayer((prev) => ({ ...prev, lv, si: nextSi, frac: 0 }));
      if (wasPlaying) {
        window.setTimeout(() => speakAt(p.id!, lv, nextSi, p.rate), 10);
      }
      toast("Audio passé en niveau " + LV[lv].label);
    },
    [getSentencesFor, getTrackRatio, speakAt, stopSpeech, toast]
  );

  const playItem = useCallback(
    (id: string, lv?: LevelKey, queue?: string[]) => {
      const p = playerRef.current;
      const targetLv = lv || levelForTrack(id);
      if (p.id === id && (!lv || lv === p.lv)) {
        if (p.playing) {
          pause();
        } else {
          startPlayback(id, p.lv, p.si, p.queue, p.qi);
        }
        return;
      }
      if (p.id === id && lv && lv !== p.lv) {
        setLevelLive(lv);
        if (!p.playing) {
          startPlayback(id, lv, p.si, p.queue, p.qi);
        }
        return;
      }
      const q = queue && queue.length ? queue : [id];
      const qi = Math.max(0, q.indexOf(id));
      startPlayback(id, targetLv, 0, q, qi);
    },
    [levelForTrack, pause, setLevelLive, startPlayback]
  );

  const playQueue = useCallback(
    (ids: string[], label?: string) => {
      if (!ids.length) return;
      const firstId = ids[0];
      startPlayback(firstId, levelForTrack(firstId), 0, [...ids], 0);
      if (label) toast(label);
    },
    [levelForTrack, startPlayback, toast]
  );

  const seekRatio = useCallback(
    (r: number) => {
      const p = playerRef.current;
      if (!p.id) return;
      const { sentences, total } = getSentencesFor(p.id, p.lv);
      if (!sentences.length) return;
      const target = Math.max(0, Math.min(0.999, r)) * total;
      let i = sentences.findIndex((s) => s.start + s.len > target);
      if (i < 0) i = sentences.length - 1;
      setPlayer((prev) => ({ ...prev, si: i, frac: 0 }));
      if (p.playing) {
        window.setTimeout(() => speakAt(p.id!, p.lv, i, p.rate), 10);
      }
    },
    [getSentencesFor, speakAt]
  );

  const playFromRatio = useCallback(
    (id: string, r: number, lv?: LevelKey, queue?: string[]) => {
      const p = playerRef.current;
      const targetLv = lv || levelForTrack(id);
      const { sentences, total } = getSentencesFor(id, targetLv);
      const target = Math.max(0, Math.min(0.999, r)) * total;
      let i = sentences.findIndex((s) => s.start + s.len > target);
      if (i < 0) i = Math.max(0, sentences.length - 1);
      if (p.id !== id) {
        const q = queue && queue.length ? queue : [id];
        startPlayback(id, targetLv, i, q, Math.max(0, q.indexOf(id)));
      } else {
        setPlayer((prev) => ({ ...prev, si: i, frac: 0, playing: true }));
        window.setTimeout(() => speakAt(id, p.lv, i, p.rate), 10);
      }
    },
    [getSentencesFor, levelForTrack, speakAt, startPlayback]
  );

  const playFromSentence = useCallback(
    (id: string, lv: LevelKey, si: number, queue?: string[]) => {
      const p = playerRef.current;
      if (p.id !== id || p.lv !== lv) {
        const q = queue && queue.length ? queue : [id];
        startPlayback(id, lv, si, q, Math.max(0, q.indexOf(id)));
      } else {
        setPlayer((prev) => ({ ...prev, si, frac: 0, playing: true }));
        window.setTimeout(() => speakAt(id, lv, si, p.rate), 10);
      }
    },
    [speakAt, startPlayback]
  );

  const seekSentence = useCallback(
    (si: number) => {
      const p = playerRef.current;
      if (!p.id) return;
      const { sentences } = getSentencesFor(p.id, p.lv);
      const clamped = Math.max(0, Math.min(sentences.length - 1, si));
      if (p.playing) {
        setPlayer((prev) => ({ ...prev, si: clamped, frac: 0 }));
        window.setTimeout(() => speakAt(p.id!, p.lv, clamped, p.rate), 10);
      } else {
        startPlayback(p.id, p.lv, clamped, p.queue, p.qi);
      }
    },
    [getSentencesFor, speakAt, startPlayback]
  );

  const togglePlay = useCallback(() => {
    const p = playerRef.current;
    if (!p.id) return;
    if (p.playing) pause();
    else startPlayback(p.id, p.lv, p.si, p.queue, p.qi);
  }, [pause, startPlayback]);

  const nextInQueue = useCallback(() => {
    const p = playerRef.current;
    if (p.qi < p.queue.length - 1) {
      const nextQi = p.qi + 1;
      const nextId = p.queue[nextQi];
      startPlayback(nextId, levelForTrack(nextId), 0, p.queue, nextQi);
    } else {
      toast("Fin de la file d’attente");
    }
  }, [levelForTrack, startPlayback, toast]);

  const cycleRate = useCallback(() => {
    const p = playerRef.current;
    const nextIdx = (p.rateIndex + 1) % RATES.length;
    const nextRate = RATES[nextIdx];
    setPlayer((prev) => ({ ...prev, rateIndex: nextIdx, rate: nextRate }));
    if (p.playing && p.id) {
      window.setTimeout(() => speakAt(p.id!, p.lv, p.si, nextRate), 10);
    }
  }, [speakAt]);

  // ================= DRAWER / OVERLAYS =================
  const [sheetOpen, setSheetOpen] = useState(false);
  const [sheetTab, setSheetTab] = useState<"tr" | "q">("tr");
  const [palOpen, setPalOpen] = useState(false);
  const [palQuery, setPalQuery] = useState("");
  const [palSel, setPalSel] = useState(0);
  const palInputRef = useRef<HTMLInputElement>(null);

  const [onbOpen, setOnbOpen] = useState(false);
  const [onbStep, setOnbStep] = useState(0);
  const [onbNiches, setOnbNiches] = useState<string[]>([]);
  const [onbLevels, setOnbLevels] = useState<Record<string, LevelKey>>({});
  const [onbFormat, setOnbFormat] = useState<"read" | "listen" | "both">("both");
  const [onbRhythm, setOnbRhythm] = useState<"quotidien" | "hebdo">("hebdo");

  const closePlayer = useCallback(() => {
    pause();
    setPlayer((prev) => ({ ...prev, id: null }));
    setSheetOpen(false);
  }, [pause]);

  const openSheet = useCallback((tab?: "tr" | "q") => {
    if (tab) setSheetTab(tab);
    setSheetOpen(true);
  }, []);

  const closeSheet = useCallback(() => setSheetOpen(false), []);

  const openPalette = useCallback(() => {
    setPalQuery("");
    setPalSel(0);
    setPalOpen(true);
    window.setTimeout(() => palInputRef.current?.focus({ preventScroll: true }), 40);
  }, []);

  const closePalette = useCallback(() => setPalOpen(false), []);

  const openOnboarding = useCallback(() => {
    setOnbStep(0);
    setOnbNiches([...store.prefs.niches]);
    setOnbLevels({ ...store.prefs.levels });
    setOnbFormat(store.prefs.format);
    setOnbRhythm(store.prefs.rhythm);
    setOnbOpen(true);
  }, [store.prefs]);

  const closeOnboarding = useCallback(() => setOnbOpen(false), []);

  useEffect(() => {
    if (palOpen || onbOpen) document.body.classList.add("lock");
    else document.body.classList.remove("lock");
    return () => document.body.classList.remove("lock");
  }, [palOpen, onbOpen]);

  // Global keyboard shortcuts (Ctrl+K, /, Escape, Space)
  useEffect(() => {
    if (isAdminRoute) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName || "";
      const typing = /INPUT|TEXTAREA|SELECT/.test(activeTag);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (palOpen) closePalette();
        else openPalette();
        return;
      }
      if (e.key === "Escape") {
        if (palOpen) closePalette();
        else if (onbOpen) closeOnboarding();
        else if (sheetOpen) closeSheet();
        return;
      }
      if (typing || palOpen || onbOpen) return;
      if (e.key === "/") {
        e.preventDefault();
        openPalette();
      } else if (e.code === "Space" && playerRef.current.id && !/BUTTON|A/.test(activeTag)) {
        e.preventDefault();
        togglePlay();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isAdminRoute, palOpen, onbOpen, sheetOpen, openPalette, closePalette, closeOnboarding, closeSheet, togglePlay]);

  // ================= PREFS & NOTES MUTATIONS =================
  const setHeroLv = useCallback(
    (lv: LevelKey) => {
      setHeroLvState(lv);
      if (playerRef.current.id === "n2") setLevelLive(lv);
    },
    [setLevelLive]
  );

  const setArtLv = useCallback(
    (id: string, lv: LevelKey) => {
      setArtLvMap((prev) => ({ ...prev, [id]: lv }));
      if (playerRef.current.id === id) setLevelLive(lv);
    },
    [setLevelLive]
  );

  const setDomainLevel = useCallback(
    (domain: string, lv: LevelKey) => {
      const next: NichePrefs = {
        ...store.prefs,
        levels: { ...store.prefs.levels, [domain]: lv },
      };
      writeStorageJson("prefs", next);
      toast(`${domain} : niveau ${LV[lv].label}`);
    },
    [store.prefs, toast]
  );

  const toggleFollowNiche = useCallback(
    (domain: string) => {
      const exists = store.prefs.niches.includes(domain);
      const nextNiches = exists
        ? store.prefs.niches.filter((x) => x !== domain)
        : [...store.prefs.niches, domain];
      const next: NichePrefs = {
        ...store.prefs,
        niches: nextNiches,
        onboarded: true,
      };
      writeStorageJson("prefs", next);
      toast(exists ? `${domain} retirée de vos niches` : `${domain} ajoutée à vos niches`);
    },
    [store.prefs, toast]
  );

  const toggleBookmark = useCallback(
    (id: string) => {
      const current = readStorageJson<string[]>("bookmarks", []);
      const has = current.includes(id);
      const next = has ? current.filter((x) => x !== id) : [...current, id];
      writeStorageJson("bookmarks", next);
      toast(has ? "Retirée des sauvegardes" : "Actu sauvegardée");
    },
    [toast]
  );

  const setNote = useCallback((id: string, text: string) => {
    const current = readStorageJson<Record<string, NoteEntry>>("notes", {});
    if (text.trim()) {
      current[id] = { text, at: Date.now() };
    } else {
      delete current[id];
    }
    writeStorageJson("notes", current);
  }, []);

  const deleteNote = useCallback(
    (id: string) => {
      const current = readStorageJson<Record<string, NoteEntry>>("notes", {});
      delete current[id];
      writeStorageJson("notes", current);
      toast("Note supprimée");
    },
    [toast]
  );

  const finishOnboarding = useCallback(async () => {
    const mergedLevels = { ...store.prefs.levels, ...onbLevels };
    onbNiches.forEach((n) => {
      if (!mergedLevels[n]) mergedLevels[n] = "p";
    });
    const nextPrefs: NichePrefs = {
      niches: [...onbNiches],
      levels: mergedLevels,
      format: onbFormat,
      rhythm: onbRhythm,
      onboarded: true,
    };
    writeStorageJson("prefs", nextPrefs);
    setOnbStep(3);

    // Sync matching niches to Supabase if signed in
    try {
      const supabase = createBrowserClient();
      const { data: userData } = await supabase.auth.getUser();
      if (userData?.user) {
        const catalog = await fetchMvpSubjectsCatalog(supabase);
        const matchingIds = catalog
          .filter((s) =>
            onbNiches.some(
              (n) =>
                normText(n) === normText(s.nom) ||
                normText(s.nom).includes(normText(n)) ||
                normText(n).includes(normText(s.nom))
            )
          )
          .map((s) => s.id_sujet);
        if (matchingIds.length > 0) {
          await fetch("/api/profile/preferences", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subjectIds: matchingIds }),
          });
        }
      }
    } catch {
      // Non-blocking sync
    }
  }, [onbFormat, onbLevels, onbNiches, onbRhythm, store.prefs.levels]);

  const playMine = useCallback(() => {
    const ids = NEWS.filter(
      (n) => !store.prefs.niches.length || store.prefs.niches.includes(n.domain)
    ).map((n) => n.id);
    setOnbOpen(false);
    playQueue(ids, `Briefing lancé · ${ids.length} actus`);
  }, [playQueue, store.prefs.niches]);

  // ================= PALETTE ITEMS =================
  const palItems = useMemo(() => {
    const nq = normText(palQuery.trim());
    const actions: {
      g: string;
      id: string;
      t: string;
      s: string;
      ic: React.ReactNode;
      action: "brief" | "onboard" | "route";
      href?: string;
    }[] = [
      {
        g: "Actions",
        id: "act-brief",
        t: "Écouter le briefing du jour",
        s: "Toutes vos niches, à votre niveau",
        ic: <HeadphonesSvg size={16} />,
        action: "brief" as const,
      },
      {
        g: "Actions",
        id: "act-onb",
        t: "Personnaliser ma veille",
        s: "Niches, niveaux, format",
        ic: <SparkSvg size={16} />,
        action: "onboard" as const,
      },
      {
        g: "Actions",
        id: "act-app",
        t: "Ouvrir mon espace",
        s: "Briefing, niches, historique",
        ic: <GridSvg size={16} />,
        action: "route" as const,
        href: "/app",
      },
      {
        g: "Actions",
        id: "act-kb",
        t: "Base de connaissances",
        s: "Recherche plein texte",
        ic: <SearchSvg size={16} />,
        action: "route" as const,
        href: "/app#recherche",
      },
    ].filter((a) => !nq || normText(a.t + " " + a.s).includes(nq));

    const doms = DOMAINS.filter((d) => nq && normText(d.name).includes(nq)).map((d) => ({
      g: "Niches",
      id: `dom-${d.slug}`,
      t: d.name,
      s: d.desc,
      ic: <span className="dot" style={{ width: 12, height: 12, background: d.color }} />,
      action: "route" as const,
      href: `/niches/${d.slug}`,
    }));

    const arts = NEWS.filter(
      (n) =>
        !nq ||
        normText(
          n.title +
            " " +
            n.domain +
            " " +
            n.summary +
            " " +
            LVK.map((k) => n[k].chapo).join(" ")
        ).includes(nq)
    ).map((n) => ({
      g: "Actus",
      id: `art-${n.id}`,
      t: n.title,
      s: `${n.domain} · ${LV[levelForDomain(n.domain)].label}`,
      ic: (
        <span
          className="pl-cover"
          style={{ width: 34, height: 34, borderRadius: 9 }}
        >
          <DomainCover domain={n.domain} />
        </span>
      ),
      action: "route" as const,
      href: `/actus/${n.slug}`,
    }));

    return [...actions, ...doms, ...arts];
  }, [levelForDomain, palQuery]);

  const executePalAction = useCallback(
    (action: "brief" | "onboard" | "route", href?: string) => {
      closePalette();
      if (action === "brief") {
        playMine();
      } else if (action === "onboard") {
        openOnboarding();
      } else if (href) {
        router.push(href);
      }
    },
    [closePalette, openOnboarding, playMine, router]
  );

  const highlightMatch = (text: string, q: string) => {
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
  };

  // Current playing track metadata for player bar & drawer
  const activeTrack = player.id ? getTrack(player.id) : null;
  const activeSentenceData = useMemo(() => {
    if (!activeTrack) return { sentences: [], total: 0, blocks: [] };
    return getTrackSentences(activeTrack, player.lv);
  }, [activeTrack, player.lv]);

  const activeDuration = activeTrack
    ? estimateTrackDuration(activeTrack, player.lv) / player.rate
    : 0;
  const activeRatio = (() => {
    if (!activeTrack || !activeSentenceData.total) return 0;
    const s = activeSentenceData.sentences[player.si];
    return s ? (s.start + s.len * player.frac) / activeSentenceData.total : 0;
  })();

  const availableFrVoices = useMemo(() => {
    void voicesTick;
    return getFrenchVoices().sort((a, b) => voiceScore(b) - voiceScore(a));
  }, [voicesTick]);

  const ctxValue: NicheContextValue = {
    prefs: store.prefs,
    bookmarks,
    notes: store.notes,
    history: store.history,
    visits: store.visits,
    heroLv,
    setHeroLv,
    artLv: artLvMap,
    setArtLv,
    levelForDomain,
    levelForTrack,
    setDomainLevel,
    toggleFollowNiche,
    toggleBookmark,
    setNote,
    deleteNote,
    player,
    getTrack,
    registerCustomTrack,
    getTrackDuration,
    getTrackRatio,
    playItem,
    playQueue,
    playFromRatio,
    playFromSentence,
    pause,
    togglePlay,
    seekSentence,
    seekRatio,
    setLevelLive,
    nextInQueue,
    cycleRate,
    closePlayer,
    sheetOpen,
    sheetTab,
    openSheet,
    closeSheet,
    setSheetTab,
    openPalette,
    closePalette,
    openOnboarding,
    closeOnboarding,
    toast,
  };

  const playerWaveHeights = useMemo(
    () => (player.id ? waveformHeights(player.id, 48) : []),
    [player.id]
  );

  return (
    <NicheContext.Provider value={ctxValue}>
      {children}

      {!isAdminRoute && (
        <>
          {/* ======================= LECTEUR FLOTTANT ======================= */}
          <div
            className={`pl${player.id ? " show" : ""}`}
            role="region"
            aria-label="Lecteur audio"
          >
            {activeTrack && (
              <div className="pl-in">
                <span className="pl-voice">
                  {player.mode === "tts" && player.voiceName
                    ? `Voix : ${player.voiceName.replace(/\s*\(.*\)/, "")}`
                    : "Aperçu sans voix — votre navigateur n’a pas de voix française"}
                </span>
                <div className="pl-cover">
                  <DomainCover domain={activeTrack.domain} />
                </div>
                <div className="pl-meta">
                  <small>
                    {activeTrack.domain} · {LV[player.lv].label}
                    {player.queue.length > 1
                      ? ` · ${player.qi + 1}/${player.queue.length}`
                      : ""}
                  </small>
                  <b>{activeTrack.title}</b>
                </div>
                <div className="pl-ctrl">
                  <button
                    type="button"
                    className="icon-btn hide-sm"
                    onClick={() => seekSentence(player.si - 1)}
                    aria-label="Phrase précédente"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M11 17l-5-5 5-5M18 17l-5-5 5-5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="play g"
                    onClick={togglePlay}
                    aria-label={player.playing ? "Pause" : "Lecture"}
                  >
                    {player.playing ? <PauseSvg size={18} /> : <PlaySvg size={18} />}
                  </button>
                  <button
                    type="button"
                    className="icon-btn hide-sm"
                    onClick={() => seekSentence(player.si + 1)}
                    aria-label="Phrase suivante"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M13 17l5-5-5-5M6 17l5-5-5-5" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    className="icon-btn"
                    onClick={nextInQueue}
                    aria-label="Actu suivante"
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M5 5.8v12.4a.8.8 0 0 0 1.2.7l9.3-6.2a.8.8 0 0 0 0-1.4L6.2 5.1A.8.8 0 0 0 5 5.8z" />
                      <rect x="17" y="5" width="2.4" height="14" rx="1" />
                    </svg>
                  </button>
                </div>

                {/* Wave */}
                <div
                  className={`wave${player.playing ? " on" : ""}`}
                  role="slider"
                  tabIndex={0}
                  aria-label="Position de lecture"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={Math.round(activeRatio * 100)}
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const r = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
                    seekRatio(r);
                  }}
                >
                  {playerWaveHeights.map((h, i) => {
                    const pos = (i + 0.5) / playerWaveHeights.length;
                    return (
                      <span
                        key={i}
                        className="b"
                        style={{
                          height: `${Math.round(h * 100)}%`,
                          background:
                            pos <= activeRatio ? "#4ade80" : "rgba(255,255,255,.2)",
                          animationDelay: `${-(i % 7) * 0.13}s`,
                        }}
                      />
                    );
                  })}
                </div>

                <span className="time">
                  {formatDuration(activeRatio * activeDuration)} /{" "}
                  {formatDuration(activeDuration)}
                </span>

                <div className="seg sm dk pl-lv" role="group" aria-label="Niveau de l'audio">
                  {LVK.map((k) => (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={player.lv === k}
                      title={LV[k].label}
                      onClick={() => {
                        setLevelLive(k);
                        if (activeTrack.id === "n2") setHeroLvState(k);
                        setArtLvMap((prev) => ({ ...prev, [activeTrack.id]: k }));
                      }}
                    >
                      {LV[k].label.slice(0, k === "d" ? 5 : 4)}.
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  className="pl-rate"
                  onClick={cycleRate}
                  aria-label="Vitesse de lecture"
                >
                  {String(player.rate).replace(".", ",")}×
                </button>
                <button
                  type="button"
                  className="icon-btn pl-x"
                  onClick={() => (sheetOpen ? closeSheet() : openSheet())}
                  aria-label="Transcription et file d'attente"
                >
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M4 6h16M4 12h10M4 18h7" />
                  </svg>
                </button>
                <button
                  type="button"
                  className="icon-btn pl-x"
                  onClick={closePlayer}
                  aria-label="Fermer le lecteur"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
            )}
          </div>

          {/* ======================= TIROIR TRANSCRIPTION ======================= */}
          <aside
            className={`sheet${sheetOpen ? " show" : ""}`}
            aria-label="Transcription et file d'attente"
            aria-hidden={!sheetOpen}
          >
            <div className="sheet-h">
              <div className="sheet-tabs" role="tablist">
                <button
                  type="button"
                  role="tab"
                  aria-selected={sheetTab === "tr"}
                  onClick={() => setSheetTab("tr")}
                >
                  Transcription
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={sheetTab === "q"}
                  onClick={() => setSheetTab("q")}
                >
                  File d&apos;attente
                </button>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={closeSheet}
                aria-label="Fermer"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <div className="sheet-b">
              {!activeTrack ? (
                <p className="muted">Lancez une actu pour afficher sa transcription.</p>
              ) : sheetTab === "tr" ? (
                <>
                  {availableFrVoices.length > 0 ? (
                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 10,
                        fontSize: 13,
                        fontWeight: 600,
                        color: "var(--body)",
                        marginBottom: 18,
                      }}
                    >
                      Voix
                      <select
                        className="select"
                        style={{ flex: 1, minWidth: 0 }}
                        value={player.voiceName || availableFrVoices[0]?.name || ""}
                        onChange={(e) => {
                          const v = availableFrVoices.find((x) => x.name === e.target.value);
                          if (!v) return;
                          selectedVoiceRef.current = v;
                          writeStorageJson("voice", v.name);
                          setPlayer((prev) => ({ ...prev, voiceName: v.name }));
                          toast("Voix : " + v.name.replace(/\s*\(.*\)/, ""));
                          if (player.playing && player.id) {
                            speakAt(player.id, player.lv, player.si, player.rate);
                          }
                        }}
                      >
                        {availableFrVoices.map((v) => (
                          <option key={v.name} value={v.name}>
                            {v.name}
                            {voiceScore(v) >= 50 ? " ★" : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                  ) : (
                    <p
                      style={{
                        fontSize: 13,
                        color: "var(--body)",
                        background: "var(--mist)",
                        padding: "10px 12px",
                        borderRadius: 10,
                        margin: "0 0 18px",
                      }}
                    >
                      Aucune voix française dans ce navigateur : lecture simulée. Ouvrez la page dans Edge (voix « Natural ») ou Chrome.
                    </p>
                  )}

                  <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                    <span
                      className="tag"
                      style={{ background: getDomainStyle(activeTrack.domain).soft }}
                    >
                      <span
                        className="dot"
                        style={{ background: getDomainStyle(activeTrack.domain).color }}
                      />
                      {activeTrack.domain}
                    </span>
                    <span className="tag" style={{ background: "var(--dark)", color: "#fff" }}>
                      {LV[player.lv].label}
                    </span>
                  </div>

                  <div className="transcript" style={{ marginTop: 14 }}>
                    {activeSentenceData.blocks.map((b, bi) => {
                      const blockSents = activeSentenceData.sentences
                        .map((s, idx) => ({ s, idx }))
                        .filter((item) => item.s.bi === bi);
                      const inner = blockSents.map(({ s, idx }) => {
                        const isOn = idx === player.si && (player.playing || player.frac > 0 || player.si > 0);
                        const isPast = idx < player.si;
                        const text =
                          b.t === "title" && !/[.?!]$/.test(activeTrack.title)
                            ? s.x.replace(/\.$/, "")
                            : s.x;
                        return (
                          <React.Fragment key={idx}>
                            <span
                              className={`s${isOn ? " on" : isPast ? " past" : ""}`}
                              onClick={() => seekSentence(idx)}
                            >
                              {text}
                            </span>{" "}
                          </React.Fragment>
                        );
                      });
                      return b.t === "title" ? (
                        <h3 key={bi} className="tr-title">
                          {inner}
                        </h3>
                      ) : (
                        <p key={bi}>{inner}</p>
                      );
                    })}
                  </div>

                  <p className="muted" style={{ fontSize: 13, marginTop: 22 }}>
                    Cliquez une phrase pour y aller. Changez de niveau dans le lecteur : la transcription suit.
                  </p>
                </>
              ) : (
                <>
                  {player.queue.map((qid, qi) => {
                    const qTrack = getTrack(qid);
                    if (!qTrack) return null;
                    const qLv = levelForTrack(qid);
                    return (
                      <button
                        key={`${qid}-${qi}`}
                        type="button"
                        className={`q-item${qi === player.qi ? " on" : ""}`}
                        onClick={() => startPlayback(qid, qLv, 0, player.queue, qi)}
                      >
                        <span className="pl-cover">
                          <DomainCover domain={qTrack.domain} />
                        </span>
                        <span style={{ minWidth: 0, flex: 1 }}>
                          <small style={{ display: "block", fontSize: 12, color: "var(--muted)" }}>
                            {qTrack.domain} · {LV[qLv].label}
                          </small>
                          <b style={{ display: "block", fontSize: 14, color: "var(--dark)" }}>
                            {qTrack.title}
                          </b>
                        </span>
                        <span className="time">
                          {formatDuration(getTrackDuration(qid, qLv))}
                        </span>
                      </button>
                    );
                  })}
                  <p className="muted" style={{ fontSize: 13, marginTop: 16 }}>
                    {player.queue.length} actu{player.queue.length > 1 ? "s" : ""} dans la file.
                  </p>
                </>
              )}
            </div>
          </aside>

          {/* ======================= MODALE ONBOARDING ======================= */}
          <div
            className={`overlay${onbOpen ? " show" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-labelledby="onbTitle"
            onClick={(e) => {
              if (e.target === e.currentTarget) closeOnboarding();
            }}
          >
            <div className="modal">
              <div className="mod-h">
                <Image
                  src="/images/Logo 1.svg"
                  alt="Niche"
                  width={90}
                  height={30}
                  className="h-7 w-auto"
                />
                <div className="prog" aria-hidden="true">
                  <i style={{ width: `${((onbStep + 1) / 4) * 100}%` }} />
                </div>
                <span className="muted" style={{ fontSize: 13 }}>
                  Étape {onbStep + 1}/4
                </span>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={closeOnboarding}
                  aria-label="Fermer"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="mod-b">
                {onbStep === 0 && (
                  <>
                    <h2 id="onbTitle">Quelles niches voulez-vous suivre ?</h2>
                    <p className="lead" style={{ marginTop: 8 }}>
                      Choisissez-en au moins une. Vous pourrez en changer à tout moment.
                    </p>
                    <div className="pick-grid">
                      {DOMAINS.map((d) => {
                        const pressed = onbNiches.includes(d.name);
                        return (
                          <button
                            key={d.slug}
                            type="button"
                            className="pick"
                            aria-pressed={pressed}
                            onClick={() =>
                              setOnbNiches((prev) =>
                                prev.includes(d.name)
                                  ? prev.filter((x) => x !== d.name)
                                  : [...prev, d.name]
                              )
                            }
                          >
                            <span
                              className="dom-ic"
                              style={{ background: d.soft, width: 38, height: 38 }}
                            >
                              <i style={{ background: d.color }} />
                            </span>
                            <span style={{ fontWeight: 600, color: "var(--dark)" }}>
                              {d.name}
                            </span>
                            <span className="ck">
                              <CheckSvg />
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </>
                )}

                {onbStep === 1 && (
                  <>
                    <h2 id="onbTitle">Quel est votre niveau dans chaque niche ?</h2>
                    <p className="lead" style={{ marginTop: 8 }}>
                      Découverte : sans jargon. Pratique : des actions concrètes. Expert : analyse et KPI.
                    </p>
                    <div style={{ marginTop: 12 }}>
                      {onbNiches.map((n) => {
                        const lv = onbLevels[n] || "p";
                        const d = getDomainStyle(n);
                        return (
                          <div key={n} className="lv-row">
                            <b>
                              <span
                                className="dot"
                                style={{ background: d.color, width: 10, height: 10 }}
                              />
                              {n}
                            </b>
                            <div className="seg" role="group" aria-label={`Niveau ${n}`}>
                              {LVK.map((k) => (
                                <button
                                  key={k}
                                  type="button"
                                  aria-pressed={k === lv}
                                  onClick={() =>
                                    setOnbLevels((prev) => ({ ...prev, [n]: k }))
                                  }
                                >
                                  {LV[k].label}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </>
                )}

                {onbStep === 2 && (
                  <>
                    <h2 id="onbTitle">Comment voulez-vous recevoir votre veille ?</h2>
                    <h3 style={{ fontSize: 16, marginTop: 22 }}>Format</h3>
                    <div className="opt-grid">
                      {[
                        { val: "read" as const, t: "À lire", s: "Email et espace en ligne" },
                        { val: "listen" as const, t: "À écouter", s: "Version audio en priorité" },
                        { val: "both" as const, t: "Les deux", s: "Lire ou écouter selon le moment" },
                      ].map((o) => (
                        <button
                          key={o.val}
                          type="button"
                          className="opt"
                          aria-pressed={onbFormat === o.val}
                          onClick={() => setOnbFormat(o.val)}
                        >
                          <b>{o.t}</b>
                          <span>{o.s}</span>
                        </button>
                      ))}
                    </div>
                    <h3 style={{ fontSize: 16, marginTop: 22 }}>Rythme</h3>
                    <div className="opt-grid">
                      {[
                        { val: "quotidien" as const, t: "Chaque jour", s: "Le Flash du matin · 2 min" },
                        { val: "hebdo" as const, t: "Chaque semaine", s: "Le Récap · 5 min" },
                      ].map((o) => (
                        <button
                          key={o.val}
                          type="button"
                          className="opt"
                          aria-pressed={onbRhythm === o.val}
                          onClick={() => setOnbRhythm(o.val)}
                        >
                          <b>{o.t}</b>
                          <span>{o.s}</span>
                        </button>
                      ))}
                    </div>
                  </>
                )}

                {onbStep === 3 && (() => {
                  const ids = NEWS.filter((n) => onbNiches.includes(n.domain)).map((n) => n.id);
                  const total = ids.reduce(
                    (acc, id) =>
                      acc + getTrackDuration(id, onbLevels[NEWS_BY_ID[id].domain] || "p"),
                    0
                  );
                  return (
                    <>
                      <div className="kicker">C’est prêt</div>
                      <h2 id="onbTitle" style={{ marginTop: 6 }}>
                        Votre veille personnalisée
                      </h2>
                      <p className="lead" style={{ marginTop: 8 }}>
                        {onbNiches.length} niche{onbNiches.length > 1 ? "s" : ""} ·{" "}
                        {onbRhythm === "quotidien" ? "chaque jour" : "chaque semaine"} ·{" "}
                        {onbFormat === "read"
                          ? "à lire"
                          : onbFormat === "listen"
                          ? "à écouter"
                          : "à lire ou écouter"}
                      </p>
                      <div className="brief">
                        <div className="brief-h">
                          <b>Briefing de la semaine</b>
                          <span style={{ fontSize: 14, color: "#cfdcd8" }}>
                            {ids.length} actu{ids.length > 1 ? "s" : ""} ·{" "}
                            {formatDuration(total)} d’écoute
                          </span>
                        </div>
                        {ids.map((id) => {
                          const n = NEWS_BY_ID[id];
                          const lv = onbLevels[n.domain] || "p";
                          return (
                            <div key={id} className="brief-row">
                              <span className="pl-cover">
                                <DomainCover domain={n.domain} />
                              </span>
                              <div style={{ flex: 1, minWidth: 0 }}>
                                <small style={{ fontSize: 12, color: "var(--muted)" }}>
                                  {n.domain} · {LV[lv].label}
                                </small>
                                <div style={{ fontWeight: 600, color: "var(--dark)", fontSize: 14 }}>
                                  {n.title}
                                </div>
                              </div>
                              <span className="time">
                                {formatDuration(getTrackDuration(id, lv))}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </>
                  );
                })()}
              </div>

              <div className="mod-f">
                {onbStep === 0 && (
                  <>
                    <span className="muted" style={{ alignSelf: "center", fontSize: 14 }}>
                      {onbNiches.length} sélectionnée{onbNiches.length > 1 ? "s" : ""}
                    </span>
                    <button
                      type="button"
                      className="btn btn-dark"
                      disabled={!onbNiches.length}
                      style={
                        !onbNiches.length ? { opacity: 0.5, cursor: "not-allowed" } : undefined
                      }
                      onClick={() => onbNiches.length && setOnbStep(1)}
                    >
                      Continuer <ArrowRightSvg />
                    </button>
                  </>
                )}
                {onbStep === 1 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setOnbStep(0)}
                    >
                      Retour
                    </button>
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={() => setOnbStep(2)}
                    >
                      Continuer <ArrowRightSvg />
                    </button>
                  </>
                )}
                {onbStep === 2 && (
                  <>
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => setOnbStep(1)}
                    >
                      Retour
                    </button>
                    <button
                      type="button"
                      className="btn btn-dark"
                      onClick={finishOnboarding}
                    >
                      Générer ma veille <SparkSvg />
                    </button>
                  </>
                )}
                {onbStep === 3 && (
                  <>
                    <Link
                      className="btn btn-ghost"
                      href="/app"
                      onClick={closeOnboarding}
                    >
                      Ouvrir mon espace
                    </Link>
                    <button type="button" className="btn btn-dark" onClick={playMine}>
                      <HeadphonesSvg /> Écouter mon briefing
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* ======================= PALETTE CTRL+K ======================= */}
          <div
            className={`overlay${palOpen ? " show" : ""}`}
            role="dialog"
            aria-modal="true"
            aria-label="Recherche"
            onClick={(e) => {
              if (e.target === e.currentTarget) closePalette();
            }}
          >
            <div className="pal">
              <div className="pal-in">
                <SearchSvg size={18} />
                <input
                  ref={palInputRef}
                  type="text"
                  value={palQuery}
                  onChange={(e) => {
                    setPalQuery(e.target.value);
                    setPalSel(0);
                  }}
                  onKeyDown={(e) => {
                    if (!palItems.length) return;
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setPalSel((s) => (s + 1) % palItems.length);
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setPalSel((s) => (s - 1 + palItems.length) % palItems.length);
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      const item = palItems[palSel];
                      if (item) {
                        executePalAction(item.action, item.href);
                      }
                    }
                  }}
                  placeholder="Rechercher une actu, une niche, une action…"
                  aria-label="Rechercher"
                  autoComplete="off"
                />
                <kbd>Échap</kbd>
              </div>
              <div className="pal-list" role="listbox">
                {palItems.length === 0 ? (
                  <div className="empty" style={{ margin: 8 }}>
                    Aucun résultat pour « {palQuery} ».
                  </div>
                ) : (
                  (() => {
                    const rows: React.ReactNode[] = [];
                    let prevGroup: string | null = null;
                    for (let idx = 0; idx < palItems.length; idx++) {
                      const it = palItems[idx];
                      const actionType = it.action;
                      const actionHref = it.href;
                      if (it.g !== prevGroup) {
                        rows.push(
                          <div key={`g-${it.g}`} className="pal-g">
                            {it.g}
                          </div>
                        );
                        prevGroup = it.g;
                      }
                      rows.push(
                        <button
                          key={it.id}
                          type="button"
                          className="pal-it"
                          role="option"
                          aria-selected={idx === palSel}
                          onClick={() => executePalAction(actionType, actionHref)}
                        >
                          <span className="ic">{it.ic}</span>
                          <span style={{ minWidth: 0 }}>
                            <b>{highlightMatch(it.t, palQuery)}</b>
                            <small>{it.s}</small>
                          </span>
                        </button>
                      );
                    }
                    return rows;
                  })()
                )}
              </div>
              <div className="pal-f">
                <span>
                  <kbd>↑</kbd> <kbd>↓</kbd> naviguer
                </span>
                <span>
                  <kbd>Entrée</kbd> ouvrir
                </span>
              </div>
            </div>
          </div>

          {/* ======================= TOASTS ======================= */}
          <div className="toasts" aria-live="polite">
            {toasts.map((t) => (
              <div key={t.id} className="toast">
                <CheckSvg />
                {t.msg}
              </div>
            ))}
          </div>
        </>
      )}
    </NicheContext.Provider>
  );
}

export { slugifyDomain };
