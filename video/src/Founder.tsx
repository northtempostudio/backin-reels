import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, OffthreadVideo, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { FONT } from "./Brand";
import { FPS, Outro, clamp, f, useSpr } from "./Reel";
import CAP from "./founder.json";

/**
 * FounderClip: you talking to camera (the newest video in Drive: BackIn Content > 04 Founder Clips),
 * with a hook line on top for the first seconds, word-by-word captions made by faster-whisper on the
 * runner (scripts/transcribe.py writes founder.json), and the usual waitlist end card.
 * founder.json in the repo is only a sample so the studio opens; each render replaces it.
 */
export type FounderProps = { hook: string; outro: boolean };
const OUTRO_SEC = 3;
const HOOK_SEC = 3.2;

export const founderMetadata: CalculateMetadataFunction<FounderProps> = ({ props }) => ({
  durationInFrames: f(Math.max(CAP.duration, 3) + (props.outro ? OUTRO_SEC : 0)),
});

/** Native-looking hook: black text on a white box, like text typed in the TikTok editor. */
const Hook: React.FC<{ text: string }> = ({ text }) => {
  const frame = useCurrentFrame();
  const s = useSpr(2, { damping: 14, stiffness: 170, mass: 0.6 });
  const out = interpolate(frame, [f(HOOK_SEC) - 8, f(HOOK_SEC)], [1, 0], clamp);
  if (!text.trim()) return null;
  return (
    <div style={{ position: "absolute", top: 260, left: 80, right: 80, display: "flex", justifyContent: "center",
      opacity: s * out, transform: `scale(${0.9 + 0.1 * s})` }}>
      <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 64, lineHeight: 1.18, letterSpacing: -1, color: "#111",
        background: "white", padding: "18px 34px", borderRadius: 22, textAlign: "center", boxShadow: "0 12px 40px rgba(0,0,0,0.35)" }}>
        {text}
      </div>
    </div>
  );
};

type W = { w: string; s: number; e: number };
/** Short chunks (max 4 words, new chunk after punctuation or a pause), current word lit in BackIn blue. */
export const chunkWords = (words: W[], max = 4): W[][] => {
  const out: W[][] = [];
  let cur: W[] = [];
  words.forEach((w, i) => {
    cur.push(w);
    const next = words[i + 1];
    if (!next || cur.length >= max || /[.,?!;:]$/.test(w.w) || next.s - w.e > 0.6) { out.push(cur); cur = []; }
  });
  return out;
};

const Captions: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const chunks = React.useMemo(() => chunkWords(CAP.words as W[]), []);
  const idx = chunks.findIndex((c, i) => t >= c[0].s - 0.05 && t < Math.min(c[c.length - 1].e + 0.35, (chunks[i + 1]?.[0].s ?? 1e9) - 0.02));
  if (idx < 0) return null;
  const live = chunks[idx];
  const pop = interpolate(t - live[0].s, [0, 0.1], [0.88, 1], clamp);
  return (
    <div style={{ position: "absolute", top: 1180, left: 70, right: 70, display: "flex", flexWrap: "wrap", justifyContent: "center",
      gap: "0 20px", transform: `scale(${pop})` }}>
      {live.map((w, i) => {
        const now = t >= w.s - 0.03 && t < w.e + 0.05;
        return (
          <span key={i} style={{ fontFamily: FONT, fontWeight: 900, fontSize: 78, letterSpacing: -1.5, textTransform: "uppercase",
            color: now ? "#5EB0FF" : "white", transform: `scale(${now ? 1.07 : 1})`, display: "inline-block",
            WebkitTextStroke: "3px rgba(0,0,0,0.85)", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,0.55)" }}>
            {w.w.replace(/[.,;:]$/, "")}
          </span>
        );
      })}
    </div>
  );
};

export const FounderClip: React.FC<FounderProps> = ({ hook, outro }) => {
  const talk = f(Math.max(CAP.duration, 3));
  return (
    <AbsoluteFill style={{ background: "black" }}>
      <Sequence durationInFrames={talk}>
        <AbsoluteFill>
          <OffthreadVideo src={staticFile("footage.mp4")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.25), transparent 25%, transparent 55%, rgba(0,0,0,0.35))" }} />
          <Hook text={hook} />
          <Captions />
        </AbsoluteFill>
      </Sequence>
      {outro && (
        <Sequence from={talk} durationInFrames={f(OUTRO_SEC)}>
          <Outro dur={f(OUTRO_SEC)} />
        </Sequence>
      )}
    </AbsoluteFill>
  );
};
