import { useState, useEffect } from "preact/hooks";

// BAGEL's graph drawn once, for the home page's hero:
//
//   <GraphFigure model="BAGEL" animate caption="..." />
//
// The nodes and edges are those of mstar/model/bagel. A request lights only the nodes
// and edges its walks run on and dims the rest: an image question runs vit_encoder and
// the LLM, an image generation runs the LLM and vae_decoder, and vae_encoder (used by
// image edits) stays dim in both. Every edge is vertical, so each arrow keeps the same
// gap to the boxes it joins. With animate, each walk's nodes and edges glow in turn, then
// the figure moves to the next request; a click on a request jumps to it and the cycle
// carries on. Nothing moves for a reader who prefers reduced motion. Styles are in
// figures.css (.mfig).

const REQUESTS = [
  {
    key: "question",
    label: "Image question",
    on: ["imgIn", "forkL", "vit", "vit2llm", "textIn", "llm", "textOut"],
    loop: "decode",
    walks: [
      { name: "prefill_vit", parts: ["imgIn", "forkL", "vit", "vit2llm", "llm"] },
      { name: "prefill_text", parts: ["textIn", "llm"] },
      { name: "decode", parts: ["llm", "loop", "textOut"] },
    ],
    out: "text",
  },
  {
    key: "generation",
    label: "Image generation",
    on: ["textIn", "llm", "llm2dec", "dec", "imgOut"],
    loop: "image_gen",
    walks: [
      { name: "prefill_text", parts: ["textIn", "llm"] },
      { name: "image_gen", parts: ["llm", "loop", "llm2dec", "dec", "imgOut"] },
    ],
    out: "image",
  },
];

const W = 380, H = 246;
const BW = 100, BH = 28;
const C1 = 70, C2 = 190, C3 = 310;   // vit_encoder, vae_encoder and vae_decoder, text prompt
const ENC_Y = 46, LLM_Y = 104, LLM_H = 34, DEC_Y = 168;
const LLM_X0 = 20, LLM_X1 = 330;
const GAP = 4;                       // between an arrow's ends and the boxes it joins
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
const ROLE = {
  enc: ["var(--fig-enc)", "var(--fig-enc-tint)"],
  llm: ["var(--fig-llm)", "var(--fig-llm-tint)"],
  dec: ["var(--fig-dec)", "var(--fig-dec-tint)"],
};

// A part of the graph glows while the walk that runs on it does, the way the old walks figure
// lit each walk. These helpers live outside the component so a re-render updates their
// elements in place and the transitions run.
const GLOW = "drop-shadow(0 0 7px color-mix(in srgb, var(--fig-wire) 70%, transparent))";
const EASE = "stroke .3s ease, stroke-width .3s ease, filter .3s ease, fill .3s ease";
const wire = (glow) => ({ stroke: "var(--fig-wire)", strokeWidth: glow ? 2.25 : 1.25, fill: "none", filter: glow ? GLOW : "none", transition: EASE });
const head = (glow) => ({ fill: "var(--fig-wire)", filter: glow ? GLOW : "none", transition: EASE });
// A downward arrow whose tip stops at y1.
const Down = ({ x, y0, y1, glow }) => (
  <g>
    <line x1={x} y1={y0} x2={x} y2={y1 - 6} style={wire(glow)} />
    <path d={`M${x} ${y1} L${x - 3.25} ${y1 - 6.5} L${x + 3.25} ${y1 - 6.5} Z`} style={head(glow)} />
  </g>
);
const Frame = ({ x, y, w, h, role, glow }) => (
  <rect x={x} y={y} width={w} height={h} rx="6" style={{
    fill: ROLE[role][1], stroke: glow ? "var(--fig-wire)" : ROLE[role][0], strokeWidth: glow ? 2 : 1.25,
    filter: glow ? GLOW : "none", transition: EASE,
  }} />
);
const Box = ({ x, y, w, h, role, label, glow }) => (
  <g>
    <Frame x={x} y={y} w={w} h={h} role={role} glow={glow} />
    <text x={x + w / 2} y={y + h / 2} text-anchor="middle" dominant-baseline="central" style={{ fill: "var(--fig-ink)", fontFamily: MONO, fontSize: 12 }}>
      {label}
    </text>
  </g>
);
const Label = ({ x, y, glow, children }) => (
  <text x={x} y={y} text-anchor="middle" dominant-baseline="central"
    style={{ fill: glow ? "var(--fig-wire)" : "var(--fig-muted)", fontSize: 13, transition: EASE }}>{children}</text>
);

// One beat per walk and one with nothing lit, then the next request.
const STEP_MS = 900;
const BEATS = REQUESTS.map((r) => r.walks.length + 1);
const CYCLE = BEATS.reduce((a, b) => a + b, 0);
const startOf = (i) => BEATS.slice(0, i).reduce((a, b) => a + b, 0);
const at = (tick) => {
  let t = tick % CYCLE;
  for (let i = 0; i < REQUESTS.length; i++) {
    if (t < BEATS[i]) return [i, t];
    t -= BEATS[i];
  }
  return [0, 0];
};

export const GraphFigure = ({ model, caption, animate = false }) => {
  const [tick, setTick] = useState(0);
  const [moving, setMoving] = useState(false);
  const [epoch, setEpoch] = useState(0);

  // A click jumps to that request's first walk, and the cycle carries on from there.
  useEffect(() => {
    if (!animate) return undefined;
    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return undefined;
    setMoving(true);
    const id = setInterval(() => setTick((t) => t + 1), STEP_MS);
    return () => clearInterval(id);
  }, [animate, epoch]);

  const [which, step] = at(tick);
  const req = REQUESTS[which];
  const on = new Set(req.on);
  const lit = new Set(moving && step < req.walks.length ? req.walks[step].parts : []);
  const fade = (id) => ({ opacity: on.has(id) ? 1 : 0.22, transition: "opacity .35s ease" });
  const glow = (id) => lit.has(id);

  const FORK = 130;   // where the image input splits towards the two encoders
  const llmMid = (LLM_X0 + LLM_X1) / 2;
  const loopTop = LLM_Y + 9, loopBottom = LLM_Y + LLM_H - 9, loopX = LLM_X1 + GAP;

  return (
    <figure className="mfig-wrap mfig-graph">
      <div className="mfig">
        {model && <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 10 }}>{model}</div>}
        <div className="mfig-tabs" role="tablist" aria-label="Request">
          {REQUESTS.map((r, i) => (
            <button
              key={r.key}
              type="button"
              role="tab"
              aria-selected={i === which}
              onClick={() => { setTick(startOf(i)); setEpoch((e) => e + 1); }}
            >
              {r.label}
            </button>
          ))}
        </div>
        <svg
          viewBox={`0 0 ${W} ${H}`}
          role="img"
          aria-label={`BAGEL's graph. An ${req.label.toLowerCase()} runs ${req.walks.map((w) => w.name).join(", ")} and returns ${req.out}.`}
          style={{ display: "block", width: "100%", maxWidth: 420, margin: "0 auto" }}
        >
          <g style={fade("imgIn")}>
            <Label x={FORK} y={12} glow={glow("imgIn")}>image</Label>
            <line x1={FORK} y1={22} x2={FORK} y2={30} style={wire(glow("imgIn"))} />
          </g>
          <g style={fade("forkL")}>
            <line x1={FORK} y1={30} x2={C1} y2={30} style={wire(glow("forkL"))} />
            <Down x={C1} y0={30} y1={ENC_Y - GAP} glow={glow("forkL")} />
          </g>
          <g style={fade("forkR")}>
            <line x1={FORK} y1={30} x2={C2} y2={30} style={wire(false)} />
            <Down x={C2} y0={30} y1={ENC_Y - GAP} />
          </g>
          <g style={fade("textIn")}>
            <Label x={C3} y={12} glow={glow("textIn")}>text</Label>
            <Down x={C3} y0={22} y1={LLM_Y - GAP} glow={glow("textIn")} />
          </g>

          <g style={fade("vit")}><Box x={C1 - BW / 2} y={ENC_Y} w={BW} h={BH} role="enc" label="vit_encoder" glow={glow("vit")} /></g>
          <g style={fade("vae")}><Box x={C2 - BW / 2} y={ENC_Y} w={BW} h={BH} role="enc" label="vae_encoder" /></g>
          <g style={fade("vit2llm")}><Down x={C1} y0={ENC_Y + BH + GAP} y1={LLM_Y - GAP} glow={glow("vit2llm")} /></g>
          <g style={fade("vae2llm")}><Down x={C2} y0={ENC_Y + BH + GAP} y1={LLM_Y - GAP} /></g>

          <g style={fade("llm")}>
            <Frame x={LLM_X0} y={LLM_Y} w={LLM_X1 - LLM_X0} h={LLM_H} role="llm" glow={glow("llm")} />
            <text x={llmMid} y={LLM_Y + LLM_H / 2} text-anchor="middle" dominant-baseline="central"
              style={{ fill: "var(--fig-ink)", fontFamily: MONO, fontSize: 12 }}>LLM</text>
            <text x={LLM_X1 - 10} y={LLM_Y + LLM_H / 2} text-anchor="end" dominant-baseline="central"
              style={{ fill: "var(--fig-wire)", fontFamily: MONO, fontSize: 11.5 }}>{req.loop} loops</text>
            <path d={`M${loopX} ${loopTop} H${loopX + 10} A7 7 0 0 1 ${loopX + 10} ${loopBottom} H${loopX + 6}`} style={wire(glow("loop"))} />
            <path d={`M${loopX} ${loopBottom} L${loopX + 6.5} ${loopBottom - 3.25} L${loopX + 6.5} ${loopBottom + 3.25} Z`} style={head(glow("loop"))} />
          </g>

          <g style={fade("textOut")}>
            <Down x={C1} y0={LLM_Y + LLM_H + GAP} y1={DEC_Y + 2} glow={glow("textOut")} />
            <Label x={C1} y={DEC_Y + BH / 2 + 4} glow={glow("textOut")}>text</Label>
          </g>
          <g style={fade("llm2dec")}><Down x={C2} y0={LLM_Y + LLM_H + GAP} y1={DEC_Y - GAP} glow={glow("llm2dec")} /></g>
          <g style={fade("dec")}><Box x={C2 - BW / 2} y={DEC_Y} w={BW} h={BH} role="dec" label="vae_decoder" glow={glow("dec")} /></g>
          <g style={fade("imgOut")}>
            <Down x={C2} y0={DEC_Y + BH + GAP} y1={DEC_Y + BH + 26} glow={glow("imgOut")} />
            <Label x={C2} y={DEC_Y + BH + 38} glow={glow("imgOut")}>image</Label>
          </g>
        </svg>
        <div className="mfig-muted" style={{ marginTop: 8, textAlign: "center", fontSize: 13 }}>
          Walks:{" "}
          <span className="mfig-mono" style={{ fontSize: 12 }}>
            {req.walks.map((w, k) => (
              <span key={w.name}>
                {k > 0 && " → "}
                <span style={{ color: moving && k === step ? "var(--fig-wire)" : "var(--fig-ink)", transition: "color .3s ease" }}>{w.name}</span>
              </span>
            ))}
          </span>
        </div>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
