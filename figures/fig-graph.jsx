import { useState, useEffect } from "preact/hooks";

// BAGEL's graph drawn once, for the home page's hero:
//
//   <GraphFigure model="BAGEL" animate caption="..." />
//
// The nodes and edges are those of mstar/model/bagel. A request lights only the nodes
// and edges its walks run on and dims the rest: an image question runs vit_encoder and
// the LLM, an image generation runs the LLM and vae_decoder, and vae_encoder (used by
// image edits) stays dim in both. Every edge is vertical, so each arrow keeps the same
// gap to the boxes it joins. The request's walks sit under the graph as pills, as in the
// walks figure. With animate, each walk's pill and the parts of the graph it runs on flash
// together, one beat apart, then the figure moves to the next request; a click on a request
// jumps to it and the cycle carries on. Each request opens with a beat in which the figure
// only switches to it, so the switch has settled before the first flash. The LLM runs every
// walk, so its box doesn't flash.
// Nothing moves for a reader who prefers reduced motion. Styles are in figures.css (.mfig).

const REQUESTS = [
  {
    key: "question",
    label: "Image question",
    on: ["imgIn", "forkL", "vit", "vit2llm", "textIn", "llm", "loop", "textOut"],
    walks: [
      { name: "prefill_vit", parts: ["imgIn", "forkL", "vit", "vit2llm"] },
      { name: "prefill_text", parts: ["textIn"] },
      { name: "decode", loop: "until the end", parts: ["loop", "textOut"] },
    ],
    out: "text",
  },
  {
    key: "generation",
    label: "Image generation",
    on: ["textIn", "llm", "loop", "llm2dec", "dec", "imgOut"],
    walks: [
      { name: "prefill_text", parts: ["textIn"] },
      { name: "image_gen", loop: "once per step", parts: ["loop", "llm2dec", "dec", "imgOut"] },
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

// These helpers live outside the component so a re-render updates their elements in
// place, and the transitions and animations run.
const wire = { stroke: "var(--fig-wire)", strokeWidth: 1.25, fill: "none" };
const head = { fill: "var(--fig-wire)" };
// A downward arrow whose tip stops at y1.
const Down = ({ x, y0, y1 }) => (
  <g>
    <line x1={x} y1={y0} x2={x} y2={y1 - 6} style={wire} />
    <path d={`M${x} ${y1} L${x - 3.25} ${y1 - 6.5} L${x + 3.25} ${y1 - 6.5} Z`} style={head} />
  </g>
);
// The tint is mostly transparent, so an opaque base keeps a flashing box's glow from showing through it.
const Box = ({ x, y, w, h, role, label }) => (
  <g>
    <rect x={x} y={y} width={w} height={h} rx="6" style={{ fill: "var(--fig-bg)" }} />
    <rect x={x} y={y} width={w} height={h} rx="6" style={{ fill: ROLE[role][1], stroke: ROLE[role][0], strokeWidth: 1.25 }} />
    <text x={x + w / 2} y={y + h / 2} text-anchor="middle" dominant-baseline="central" style={{ fill: "var(--fig-ink)", fontFamily: MONO, fontSize: 12 }}>
      {label}
    </text>
  </g>
);
const Label = ({ x, y, children }) => (
  <text x={x} y={y} text-anchor="middle" dominant-baseline="central" style={{ fill: "var(--fig-muted)", fontSize: 13 }}>{children}</text>
);
const Arrow = () => (
  <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" style={{ display: "block", width: "1.5em", height: "0.833em" }}>
    <line x1="0" y1="5" x2="12" y2="5" stroke="var(--fig-wire)" stroke-width="1.25" />
    <path d="M18 5 L11.5 1.75 L11.5 8.25 Z" fill="var(--fig-wire)" />
  </svg>
);

// An opening beat, in which the figure switches to the request, then one beat per walk.
// A flash (1.5 s in figures.css) ends inside its beat, so changing beats never cuts one
// short. Every change at a switch takes SWITCH, so they move together.
const STEP_MS = 1800;
const SWITCH = ".5s ease";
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

  const [which, beat] = at(tick);
  const req = REQUESTS[which];
  const on = new Set(req.on);
  const walk = moving && beat > 0 ? req.walks[beat - 1] : null;
  const lit = new Set(walk ? walk.parts : []);
  // Two class names for one animation, alternating by beat, restart it on a part lit twice in a row.
  const pulseClass = tick % 2 ? "mfig-pulse-b" : "mfig-pulse-a";
  const part = (id) => ({
    className: lit.has(id) ? pulseClass : undefined,
    style: { opacity: on.has(id) ? 1 : 0.22, transition: `opacity ${SWITCH}` },
  });

  const FORK = 130;   // where the image input splits towards the two encoders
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
          <g {...part("imgIn")}>
            <Label x={FORK} y={12}>image</Label>
            <line x1={FORK} y1={22} x2={FORK} y2={30} style={wire} />
          </g>
          <g {...part("forkL")}>
            <line x1={FORK} y1={30} x2={C1} y2={30} style={wire} />
            <Down x={C1} y0={30} y1={ENC_Y - GAP} />
          </g>
          <g {...part("forkR")}>
            <line x1={FORK} y1={30} x2={C2} y2={30} style={wire} />
            <Down x={C2} y0={30} y1={ENC_Y - GAP} />
          </g>
          <g {...part("textIn")}>
            <Label x={C3} y={12}>text</Label>
            <Down x={C3} y0={22} y1={LLM_Y - GAP} />
          </g>

          <g {...part("vit")}><Box x={C1 - BW / 2} y={ENC_Y} w={BW} h={BH} role="enc" label="vit_encoder" /></g>
          <g {...part("vae")}><Box x={C2 - BW / 2} y={ENC_Y} w={BW} h={BH} role="enc" label="vae_encoder" /></g>
          <g {...part("vit2llm")}><Down x={C1} y0={ENC_Y + BH + GAP} y1={LLM_Y - GAP} /></g>
          <g {...part("vae2llm")}><Down x={C2} y0={ENC_Y + BH + GAP} y1={LLM_Y - GAP} /></g>

          <g {...part("llm")}>
            <rect x={LLM_X0} y={LLM_Y} width={LLM_X1 - LLM_X0} height={LLM_H} rx="6"
              style={{ fill: ROLE.llm[1], stroke: ROLE.llm[0], strokeWidth: 1.25 }} />
            <text x={(LLM_X0 + LLM_X1) / 2} y={LLM_Y + LLM_H / 2} text-anchor="middle" dominant-baseline="central"
              style={{ fill: "var(--fig-ink)", fontFamily: MONO, fontSize: 12 }}>LLM</text>
          </g>
          <g {...part("loop")}>
            <path className="mfig-stroke" d={`M${loopX} ${loopTop} H${loopX + 10} A7 7 0 0 1 ${loopX + 10} ${loopBottom} H${loopX + 6}`} style={wire} />
            <path d={`M${loopX} ${loopBottom} L${loopX + 6.5} ${loopBottom - 3.25} L${loopX + 6.5} ${loopBottom + 3.25} Z`} style={head} />
          </g>

          <g {...part("textOut")}>
            <Down x={C1} y0={LLM_Y + LLM_H + GAP} y1={DEC_Y + 2} />
            <Label x={C1} y={DEC_Y + BH / 2 + 4}>text</Label>
          </g>
          <g {...part("llm2dec")}><Down x={C2} y0={LLM_Y + LLM_H + GAP} y1={DEC_Y - GAP} /></g>
          <g {...part("dec")}><Box x={C2 - BW / 2} y={DEC_Y} w={BW} h={BH} role="dec" label="vae_decoder" /></g>
          <g {...part("imgOut")}>
            <Down x={C2} y0={DEC_Y + BH + GAP} y1={DEC_Y + BH + 26} />
            <Label x={C2} y={DEC_Y + BH + 38}>image</Label>
          </g>
        </svg>
        {/* Both requests' pills share one grid cell, so switching doesn't move the page. The old
            row fades out in the first half of the switch and the new one in the second, so their
            pills never overlap. */}
        <div className="mfig-walk-rows" style={{ display: "grid", marginTop: 10 }}>
          {REQUESTS.map((r, i) => (
            <div
              key={r.key}
              aria-hidden={i !== which}
              style={{
                gridArea: "1 / 1", display: "flex", justifyContent: "center", alignItems: "flex-start", gap: "0.667em",
                opacity: i === which ? 1 : 0, transition: i === which ? "opacity .25s ease .25s" : "opacity .25s ease",
              }}
            >
              {r.walks.map((w, k) => [
                k > 0 && <div key={"a" + k} style={{ marginTop: "0.75em" }}><Arrow /></div>,
                <div key={w.name} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "0.25em" }}>
                  <span
                    className={walk === w ? pulseClass : undefined}
                    style={{
                      "--pill-c": w.loop ? "var(--fig-wire)" : "var(--fig-llm)",
                      display: "flex",
                      alignItems: "center",
                      height: "2.333em",
                      boxSizing: "border-box",
                      padding: "0 0.667em",
                      borderRadius: 6,
                      border: `1px ${w.loop ? "dashed" : "solid"} var(--pill-c)`,
                      background: "var(--fig-llm-tint)",
                      fontFamily: MONO,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {w.name}
                  </span>
                  {w.loop && <span className="mfig-wire" style={{ fontSize: "0.96em", whiteSpace: "nowrap" }}>loops {w.loop}</span>}
                </div>,
              ])}
            </div>
          ))}
        </div>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
