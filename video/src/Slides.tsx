import React from "react";
import { AbsoluteFill, CalculateMetadataFunction, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";
import { BLUE, Backdrop, FONT } from "./Brand";
import { Outro, clamp, f, useSpr } from "./Reel";
import S from "./slides.json";

/**
 * SlideFacts: the TikTok "listicle" format that grows accounts from zero. A hook slide, a few short points,
 * then the BackIn line and the waitlist end card. No music on purpose: add a trending sound in the TikTok or
 * Instagram app, which those apps favour over baked-in audio.
 * Edit slides.json on github.com, or type new text in the Render reel form (points split with |).
 */
export type SlidesProps = { hook: string; slides: string[]; cta: string };
export const slidesDefaults: SlidesProps = { hook: S.hook, slides: S.slides, cta: S.cta };
const SLIDE_SEC = 2.8;
const HOOK_SEC = 2.4;
const OUTRO_SEC = 2.5;
const total = (p: SlidesProps) => HOOK_SEC + (p.slides.length + 1) * SLIDE_SEC + OUTRO_SEC;

export const slidesMetadata: CalculateMetadataFunction<SlidesProps> = ({ props }) => ({ durationInFrames: f(total(props)) });

const Card: React.FC<{ text: string; n?: number; of?: number; big?: boolean; dur: number }> = ({ text, n, of, big, dur }) => {
  const frame = useCurrentFrame();
  const s = useSpr(0, { damping: 15, stiffness: 150, mass: 0.7 });
  const out = interpolate(frame, [dur - 6, dur], [1, 0], clamp);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: out }}>
      <Backdrop glow={big ? 1.4 : 1} />
      {n !== undefined && of !== undefined && (
        <div style={{ position: "absolute", top: 150, left: 90, right: 90, display: "flex", gap: 14 }}>
          {Array.from({ length: of }).map((_, i) => (
            <div key={i} style={{ flex: 1, height: 10, borderRadius: 5, background: i <= n ? BLUE : "rgba(255,255,255,0.18)" }} />
          ))}
        </div>
      )}
      {n !== undefined && (
        <div style={{ position: "absolute", top: 520, fontFamily: FONT, fontWeight: 900, fontSize: 150, color: BLUE, opacity: s,
          transform: `translateY(${(1 - s) * 30}px)` }}>{n + 1}</div>
      )}
      <div style={{ padding: "0 100px", textAlign: "center", fontFamily: FONT, fontWeight: big ? 850 : 760, fontSize: big ? 104 : 78,
        lineHeight: 1.12, letterSpacing: big ? -3 : -1.5, color: "white", opacity: s, transform: `translateY(${(1 - s) * 50}px)`,
        textShadow: "0 8px 30px rgba(0,0,0,0.5)" }}>
        {text}
      </div>
      <div style={{ position: "absolute", bottom: 170, display: "flex", alignItems: "center", gap: 18, opacity: 0.85 }}>
        <Img src={staticFile("icon.png")} style={{ width: 64, height: 64, borderRadius: 15 }} />
        <div style={{ fontFamily: FONT, fontWeight: 800, fontSize: 44, color: "white" }}>Back<span style={{ color: BLUE }}>In</span></div>
      </div>
    </AbsoluteFill>
  );
};

export const SlideFacts: React.FC<SlidesProps> = (props) => {
  const { hook, slides, cta } = props;
  const h = f(HOOK_SEC);
  const one = f(SLIDE_SEC);
  const ctaAt = h + slides.length * one;
  return (
    <AbsoluteFill style={{ background: "#040915" }}>
      <Sequence durationInFrames={h}><Card text={hook} big dur={h} /></Sequence>
      {slides.map((t, i) => (
        <Sequence key={i} from={h + i * one} durationInFrames={one}><Card text={t} n={i} of={slides.length} dur={one} /></Sequence>
      ))}
      <Sequence from={ctaAt} durationInFrames={one}><Card text={cta} big dur={one} /></Sequence>
      <Sequence from={ctaAt + one} durationInFrames={f(OUTRO_SEC)}><Outro dur={f(OUTRO_SEC)} /></Sequence>
    </AbsoluteFill>
  );
};
