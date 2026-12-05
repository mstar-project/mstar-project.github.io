// Copied from mstar's docs/mintlify/snippets/fig-streaming.jsx so the site and the docs draw the same figure.
import { useState, useEffect } from "preact/hooks";

// Orpheus streaming, frame by frame, for Why M*:
//
//   <StreamingFigure caption="..." />
//
// The LLM writes 28 frames of 7 audio tokens each. The SNAC decoder runs on Orpheus's
// default schedule (OrpheusModelConfig.snac_chunk_schedule, then snac_chunk_frames): after
// 4 frames, then every 2 frames three times, then every 4. When the LLM stops, a final
// flush decodes the 2 frames left after frame 26. Mintlify evaluates each snippet on
// its own, so the pieces sit inside the component. Styles are in style.css (.mfig).

export const StreamingFigure = ({ caption }) => {
  const FRAMES = 28;
  const RUNS = [4, 6, 8, 10, 14, 18, 22, 26, 28];
  const SPANS = [[1, 4, "4 frames"], [5, 10, "then every 2"], [11, 26, "then every 4"], [27, 28, "flush"]];
  const CELL = 13, GAP = 3;
  const [t, setT] = useState(FRAMES);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    if (!playing) return undefined;
    const id = setInterval(() => {
      setT((v) => {
        if (v >= FRAMES) { setPlaying(false); return v; }
        return v + 1;
      });
    }, 170);
    return () => clearInterval(id);
  }, [playing]);

  const play = () => { if (t >= FRAMES) setT(0); setPlaying(true); };
  const runs = RUNS.filter((r) => r <= t).length;
  // Cell and gap sizes are CSS variables so figures.css can shrink the strip on phones.
  const C = `var(--sc-cell, ${CELL}px)`, G = `var(--sc-gap, ${GAP}px)`;
  const cols = `repeat(${FRAMES}, ${C})`;
  const span = (n) => `calc(${n} * (${C} + ${G}) + ${C})`;
  const colX = (f) => `calc(${f - 1} * (${C} + ${G}))`;

  return (
    <figure className="mfig-wrap mfig-streaming">
      <div className="mfig">
        <div style={{ width: span(FRAMES - 1), margin: "0 auto" }}>
          <div className="mfig-controls" style={{ alignItems: "center", flexWrap: "wrap", gap: "8px 12px" }}>
            <button type="button" className="mfig-button" aria-pressed={playing} onClick={() => (playing ? setPlaying(false) : play())}>
              {playing ? "Pause" : t >= FRAMES ? "Replay" : "Play"}
            </button>
            <input
              type="range"
              min={0}
              max={FRAMES}
              value={t}
              aria-label="Frames generated"
              onChange={(e) => { setPlaying(false); setT(Number(e.target.value)); }}
              style={{ width: "var(--sc-range, 150px)", accentColor: "var(--fig-wire)" }}
            />
            <span className="mfig-muted" style={{ fontSize: 12.5, fontVariantNumeric: "tabular-nums" }}>
              {t} of {FRAMES} frames, {runs} decoder {runs === 1 ? "run" : "runs"}
            </span>
          </div>

          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>LLM</div>
          <div style={{ position: "relative", height: 22, width: span(FRAMES - 1) }}>
            {SPANS.map(([a, b, label]) => (
              <div key={label} style={{ position: "absolute", left: colX(a), width: span(b - a), top: 0 }}>
                <div className="mfig-wire" style={{ fontSize: "var(--sc-label, 12px)", textAlign: "center", whiteSpace: "nowrap" }}>{label}</div>
                <div style={{ height: 5, marginTop: 2, borderTop: "1px solid var(--fig-wire)", borderLeft: "1px solid var(--fig-wire)", borderRight: "1px solid var(--fig-wire)" }} />
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: cols, columnGap: G, marginTop: 4 }}>
            {Array.from({ length: FRAMES }, (_, i) => (
              <div
                key={i}
                style={{
                  height: 22,
                  borderRadius: 3,
                  border: i < t ? "1px solid var(--fig-llm)" : "1px dashed var(--fig-rule)",
                  background: i < t ? "var(--fig-llm-tint)" : "transparent",
                }}
              />
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: cols, columnGap: G, height: 30 }}>
            {Array.from({ length: FRAMES }, (_, i) => (
              <div key={i} style={{ display: "flex", justifyContent: "center" }}>
                {RUNS.includes(i + 1) && (
                  <div style={{ width: 0, height: "100%", borderLeft: `1px dashed ${i < t ? "var(--fig-wire)" : "var(--fig-rule)"}` }} />
                )}
              </div>
            ))}
          </div>

          <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 8 }}>SNAC decoder</div>
          <div style={{ display: "grid", gridTemplateColumns: cols, columnGap: G }}>
            {Array.from({ length: FRAMES }, (_, i) => (
              <div key={i} style={{ height: 22 }}>
                {RUNS.includes(i + 1) && (
                  <div
                    style={{
                      height: 22,
                      borderRadius: 3,
                      border: i < t ? "1px solid var(--fig-dec)" : "1px dashed var(--fig-rule)",
                      background: i < t ? "var(--fig-dec-tint)" : "transparent",
                    }}
                  />
                )}
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "2px 16px", marginTop: 10, fontSize: 12.5 }}>
            <span className={t >= RUNS[0] ? "" : "mfig-muted"}>first audio after frame {RUNS[0]}</span>
            <span className="mfig-muted">1 frame = 7 tokens = 85 ms of audio</span>
          </div>
        </div>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
