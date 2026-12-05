// Copied from mstar's docs/mintlify/snippets/fig-walks.jsx so the site and the docs draw the same figure.

// Two BAGEL requests over the same three nodes, for Why M*:
//
//   <WalksFigure model="BAGEL" caption="..." />
//
// Each node is drawn once, as a column. A request is a row, and its walks, named as in
// mstar/model/bagel, sit in the column of the node they run on, so both rows visibly
// share the one LLM. A walk that spans two nodes appears in both columns. Mintlify
// evaluates each snippet on its own, so the pieces sit inside the component. Styles
// are in style.css (.mfig).

export const WalksFigure = ({ model, caption, animate = false }) => {
  const nodes = [
    { name: "vit_encoder", role: "enc" },
    { name: "LLM", role: "llm" },
    { name: "vae_decoder", role: "dec" },
  ];
  const rows = [
    {
      label: "Image question",
      cells: [
        [{ name: "prefill_vit" }],
        [{ name: "prefill_vit" }, { name: "prefill_text" }, { name: "decode", loop: "until the end" }],
        [],
      ],
      out: "text",
    },
    {
      label: "Image generation",
      cells: [
        [],
        [{ name: "prefill_text" }, { name: "image_gen", loop: "once per step" }],
        [{ name: "image_gen" }],
      ],
      out: "image",
    },
  ];
  // figures.css narrows the columns and type on phones through these variables.
  const COLS = "var(--walks-cols, 102px 28px 132px 28px 102px 28px 44px)";
  const roleColor = { enc: "var(--fig-enc)", llm: "var(--fig-llm)", dec: "var(--fig-dec)" };
  const roleTint = { enc: "var(--fig-enc-tint)", llm: "var(--fig-llm-tint)", dec: "var(--fig-dec-tint)" };

  const Arrow = () => (
    <svg width="18" height="10" viewBox="0 0 18 10" aria-hidden="true" style={{ display: "block", width: "var(--walks-arrow, 18px)" }}>
      <line x1="0" y1="5" x2="12" y2="5" stroke="var(--fig-wire)" strokeWidth="1.25" />
      <path d="M18 5 L11.5 1.75 L11.5 8.25 Z" fill="var(--fig-wire)" />
    </svg>
  );

  const PILL = 28;
  const GAP = 6;
  const STEP = PILL + GAP;

  // With animate, each walk lights up in reading order, one after another (figures.css).
  let steps = 0;
  const seqOf = rows.map((row) => row.cells.map((walks) => { const s = steps; steps += walks.length; return s; }));

  const Walk = ({ walk, role, seq }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <span
        className={animate ? "mfig-step" : undefined}
        style={{
          "--seq": seq,
          "--pill-c": walk.loop ? "var(--fig-wire)" : roleColor[role],
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          width: "100%",
          height: PILL,
          boxSizing: "border-box",
          padding: "0 var(--walks-pill-pad, 6px)",
          borderRadius: 6,
          border: `1px ${walk.loop ? "dashed" : "solid"} var(--pill-c)`,
          background: roleTint[role],
          fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
          fontSize: "var(--walks-pill-font, 12px)",
          whiteSpace: "nowrap",
        }}
      >
        {walk.name}
      </span>
      {walk.loop && (
        <span className="mfig-wire" style={{ fontSize: "var(--walks-loop-font, 11.5px)", whiteSpace: "nowrap" }}>
          loops {walk.loop}
        </span>
      )}
    </div>
  );

  const header = [];
  nodes.forEach((n, i) => {
    if (i > 0) header.push(<div key={"ha" + i} />);
    header.push(
      <div key={n.name} style={{ display: "flex", justifyContent: "center" }}>
        <span className="mfig-node" data-role={n.role}>{n.name}</span>
      </div>
    );
  });
  header.push(<div key="ha-out" />, <div key="hout" />);

  // A cell's first walk lines up with the previous cell's last walk, so every arrow
  // runs straight from the walk that sends to the walk that receives.
  const rowCells = (row, r) => {
    const offsets = [];
    let top = 0;
    let prev = -1;
    row.cells.forEach((walks, i) => {
      if (walks.length) {
        if (prev >= 0) top += (row.cells[prev].length - 1) * STEP;
        offsets[i] = top;
        prev = i;
      }
    });
    const last = prev;
    const outTop = offsets[last] + (row.cells[last].length - 1) * STEP;
    const arrowAt = (y, key) => (
      <div key={key} style={{ alignSelf: "start", marginTop: y + PILL / 2 - 5, display: "flex", justifyContent: "center" }}>
        <Arrow />
      </div>
    );
    const label = (key) => (
      <div key={key} className="mfig-muted" style={{ alignSelf: "start", marginTop: outTop, height: PILL, display: "flex", alignItems: "center", paddingLeft: 3, fontSize: "var(--walks-out-font, 13px)" }}>
        {row.out}
      </div>
    );
    const out = [];
    row.cells.forEach((walks, i) => {
      if (i > 0) {
        if (walks.length && row.cells[i - 1].length) out.push(arrowAt(offsets[i], "a" + i));
        else if (i === last + 1) out.push(arrowAt(outTop, "a" + i));
        else out.push(<div key={"a" + i} />);
      }
      if (i === last + 1) {
        out.push(label("c" + i));
        return;
      }
      out.push(
        <div key={"c" + i} style={{ display: "flex", flexDirection: "column", gap: GAP, alignSelf: "start", marginTop: offsets[i] || 0 }}>
          {walks.map((w, j) => (
            <Walk key={w.name + j} walk={w} role={nodes[i].role} seq={seqOf[r][i] + j} />
          ))}
        </div>
      );
    });
    if (last === row.cells.length - 1) out.push(arrowAt(outTop, "a-out"), label("out"));
    return out;
  };

  return (
    <figure className={animate ? "mfig-wrap mfig-walks mfig-animate" : "mfig-wrap mfig-walks"} style={animate ? { "--steps": steps } : undefined}>
      <div className="mfig">
        <div style={{ width: "max-content", margin: "0 auto" }}>
          {model && <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 12 }}>{model}</div>}
          <div style={{ display: "grid", gridTemplateColumns: COLS, alignItems: "center", paddingBottom: 14, borderBottom: "1px solid var(--fig-rule)" }}>
            {header}
          </div>
          {rows.map((row, r) => (
            <div key={row.label} style={{ paddingTop: 16 }}>
              <div style={{ fontWeight: 600, fontSize: 13.5, marginBottom: 10 }}>{row.label}</div>
              <div style={{ display: "grid", gridTemplateColumns: COLS, alignItems: "start" }}>
                {rowCells(row, r)}
              </div>
            </div>
          ))}
        </div>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
