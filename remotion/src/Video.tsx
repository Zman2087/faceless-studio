import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { loadCustomFont } from "./fonts";
import { Spec, Theme, Word, Overlay } from "./types";
import { DEFAULT_THEME, tone, onAccent } from "./theme";
import { ShotView, Headline, StampMark } from "./shots/Shots";

const resolve = (src: string) => (/^(https?:|data:)/.test(src) ? src : staticFile(src));

// Burned-in captions: groups words into short chunks, current word in the accent colour.
const Captions: React.FC<{ words: Word[]; t: Theme; per: number; y: number; upper: boolean }> = ({ words, t, per, y, upper }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const now = f / fps;
  const clean = words.filter((w) => w.e > w.s && w.w.trim() && !/^\[.*\]$/.test(w.w.trim()));
  const chunks: Word[][] = [];
  let cur: Word[] = [];
  for (const w of clean) {
    cur.push(w);
    const brk = /[.!?,;:]$/.test(w.w) || cur.length >= per;
    if (brk) { chunks.push(cur); cur = []; }
  }
  if (cur.length) chunks.push(cur);
  const chunk = chunks.find((c, i) => now >= c[0].s - 0.05 && now < (chunks[i + 1]?.[0].s ?? c[c.length - 1].e + 0.4));
  if (!chunk) return null;
  const p = spring({ frame: f - chunk[0].s * fps, fps, config: { damping: 14, mass: 0.5 } });
  return (
    <div style={{ position: "absolute", left: 60, right: 60, top: y, textAlign: "center", transform: `scale(${0.9 + 0.1 * p})` }}>
      {chunk.map((w, i) => {
        const on = now >= w.s && now < w.e + 0.05;
        const txt = upper ? w.w.toUpperCase() : w.w;
        return (
          <span key={i} style={{
            fontFamily: t.font, fontWeight: 900, fontSize: 78, lineHeight: 1.15, color: on ? t.accent : t.text,
            WebkitTextStroke: "3px rgba(0,0,0,.9)", paintOrder: "stroke fill", textShadow: "0 6px 18px rgba(0,0,0,.6)", marginRight: 18,
          }}>{txt}</span>
        );
      })}
    </div>
  );
};

const OverlayView: React.FC<{ o: Overlay; t: Theme }> = ({ o, t }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const instant = o.at === 0; // anything on screen at 0 s is the hook frame: no fade-in
  const p = instant ? 1 : spring({ frame: f, fps, config: { damping: 15 } });
  if (o.type === "headline") return <AbsoluteFill style={{ top: o.y ?? 240, justifyContent: "flex-start" }}><Headline text={o.text} highlight={o.highlight} t={t} size={84} delay={instant ? -1 : 0} /></AbsoluteFill>;
  if (o.type === "stamp") return <StampMark s={{ text: o.text, color: o.color, y: o.y, at: 0 }} t={t} base={0} />;
  if (o.type === "lowerthird")
    return (
      <div style={{ position: "absolute", left: 60, bottom: o.y ?? 420, opacity: p, transform: `translateX(${(1 - p) * -80}px)` }}>
        <div style={{ background: tone(t, o.color), color: onAccent(tone(t, o.color)), fontFamily: t.font, fontWeight: 800, fontSize: 52, padding: "14px 26px", borderRadius: 14, display: "table" }}>{o.text}</div>
        {o.sub && <div style={{ display: "table", marginTop: 10, background: "rgba(0,0,0,.65)", color: "#fff", fontFamily: t.font, fontWeight: 600, fontSize: 38, padding: "10px 22px", borderRadius: 12 }}>{o.sub}</div>}
      </div>
    );
  // textover: the TikTok-style text box used on silent b-roll
  return (
    <div style={{ position: "absolute", left: 70, right: 70, top: o.y ?? 300, display: "flex", justifyContent: "center", opacity: p }}>
      <div style={{ background: "#FFFFFF", color: "#111", fontFamily: t.font, fontWeight: 700, fontSize: 56, lineHeight: 1.25, padding: "22px 30px", borderRadius: 18, textAlign: "center", boxShadow: "0 10px 30px rgba(0,0,0,.35)" }}>
        {o.text}
      </div>
    </div>
  );
};

export const Video: React.FC<Spec> = (spec) => {
  const { fps } = useVideoConfig();
  const t: Theme = { ...DEFAULT_THEME, ...(spec.theme || {}) };
  loadCustomFont(spec.theme?.font, (spec.theme as any)?.font_file);
  t.font = `"${t.font}", Montserrat, sans-serif`;
  const shots = [...(spec.shots || [])].sort((a, b) => a.at - b.at);
  const total = Math.round(spec.duration * fps);
  const cap = { enabled: true, words_per_chunk: 3, y: 1280, case: "sentence", ...(spec.captions || {}) };
  return (
    <AbsoluteFill style={{ background: t.bg }}>
      {shots.map((s, i) => {
        const from = Math.round(s.at * fps);
        const to = i + 1 < shots.length ? Math.round(shots[i + 1].at * fps) : total;
        if (to <= from) return null;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from} name={`${i + 1}. ${s.type}`}>
            <Fade dur={to - from} first={i === 0}><ShotView s={s} t={t} base={s.at} /></Fade>
          </Sequence>
        );
      })}
      {(spec.overlays || []).map((o, i) => {
        const from = Math.round(o.at * fps);
        const to = Math.round((o.end ?? spec.duration) * fps);
        return to > from ? <Sequence key={"o" + i} from={from} durationInFrames={to - from} name={`overlay ${o.type}`}><OverlayView o={o} t={t} /></Sequence> : null;
      })}
      {cap.enabled && spec.words && spec.words.length > 0 && <Captions words={spec.words} t={t} per={cap.words_per_chunk!} y={cap.y!} upper={cap.case === "upper"} />}
      {spec.watermark && <div style={{ position: "absolute", right: 40, top: 60, fontFamily: t.font, fontWeight: 700, fontSize: 30, color: "rgba(255,255,255,.7)" }}>{spec.watermark}</div>}
      {spec.ai_label !== false && <div style={{ position: "absolute", left: 40, top: 60, fontFamily: "monospace", fontSize: 22, color: "rgba(255,255,255,.55)" }}>AI-generated</div>}
      {spec.audio && <Audio src={resolve(spec.audio)} volume={spec.audio_volume ?? 1} />}
      {spec.music && <Audio src={resolve(spec.music)} volume={spec.music_volume ?? 0.12} loop />}
    </AbsoluteFill>
  );
};

// 4-frame cross-fade between shots (the first shot is on screen from frame 0: the hook frame).
const Fade: React.FC<{ dur: number; first: boolean; children: React.ReactNode }> = ({ dur, first, children }) => {
  const f = useCurrentFrame();
  const o = first ? 1 : interpolate(f, [0, 4], [0, 1], { extrapolateRight: "clamp" });
  return <AbsoluteFill style={{ opacity: o }}>{children}</AbsoluteFill>;
};
