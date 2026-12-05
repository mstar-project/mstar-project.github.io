// BAGEL's classifier-free guidance as M* runs it, for the launch post:
//
//   <CfgFigure caption="..." />
//
// The three LLM branches (node names as in the post's listing) run in parallel, combine_cfg
// merges them, and the latents loop back for the next step; after the last step they go to
// the VAE decoder. With animate, the branches light up together, then combine_cfg
// (figures.css). Drawn in the docs' figure style (.mfig).

export const CfgFigure = ({ caption, animate = true }) => {
  const mono = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
  const W = 640, H = 214;
  const BX = 34, BW = 150, PH = 30, rows = [22, 72, 122];
  const CX = 330, CW = 132, CY = 72;
  const mid = (y) => y + PH / 2;
  const branches = ["LLM", "LLM_cfg_text", "LLM_cfg_img"];
  const wire = { stroke: "var(--fig-wire)", strokeWidth: 1.25, fill: "none" };
  const head = (x, y) => <path d={`M${x} ${y} L${x - 6.5} ${y - 3.25} L${x - 6.5} ${y + 3.25} Z`} fill="var(--fig-wire)" />;
  const pill = (x, y, w, label, role, cls) => (
    <g className={cls}>
      <rect x={x} y={y} width={w} height={PH} rx="6" fill={`var(--fig-${role}-tint)`} stroke={`var(--fig-${role})`} strokeWidth="1" />
      <text x={x + w / 2} y={y + PH / 2 + 4.2} textAnchor="middle" fontFamily={mono} fontSize="12.5" fill="var(--fig-ink)">{label}</text>
    </g>
  );
  const loopY = 182;

  return (
    <figure className={animate ? "mfig-wrap mfig-cfg mfig-cfg-animate" : "mfig-wrap mfig-cfg"}>
      <div className="mfig">
        <svg viewBox={`0 0 ${W} ${H}`} width={W} style={{ display: "block", maxWidth: "100%", height: "auto", margin: "0 auto" }}
          role="img" aria-label="Three guidance branches run in parallel, combine_cfg merges them, and the latents loop back each step">
          {rows.map((y, i) => (
            <g key={"e" + i}>
              <path d={`M${BX + BW} ${mid(y)} C ${BX + BW + 80} ${mid(y)}, ${CX - 80} ${mid(CY)}, ${CX - 7} ${mid(CY)}`} {...wire} />
            </g>
          ))}
          {head(CX - 1, mid(CY))}
          <path d={`M${CX + CW / 2} ${CY + PH} V${loopY - 8} Q${CX + CW / 2} ${loopY} ${CX + CW / 2 - 8} ${loopY} H${16} Q8 ${loopY} 8 ${loopY - 8} V${mid(rows[0]) + 8} Q8 ${mid(rows[0])} 16 ${mid(rows[0])} H${BX - 7}`}
            {...wire} strokeDasharray="5 3" />
          {rows.slice(1).map((y, i) => (
            <path key={"l" + i} d={`M8 ${mid(y)} H${BX - 7}`} {...wire} strokeDasharray="5 3" />
          ))}
          {rows.map((y, i) => <g key={"h" + i}>{head(BX - 1, mid(y))}</g>)}
          <text x={(CX + CW / 2 + 8) / 2 + 4} y={loopY + 18} textAnchor="middle" fontSize="12" fill="var(--fig-wire)">latents, once per denoising step</text>
          <path d={`M${CX + CW} ${mid(CY)} H${CX + CW + 36}`} {...wire} />
          {head(CX + CW + 42, mid(CY))}
          <text x={CX + CW + 50} y={mid(CY) + 4.2} fontFamily={mono} fontSize="12.5" fill="var(--fig-muted)">vae_decoder</text>
          <text x={CX + CW + 50} y={mid(CY) + 22} fontSize="11.5" fill="var(--fig-muted)">after the last step</text>
          {branches.map((b, i) => <g key={b}>{pill(BX, rows[i], BW, b, "llm", "mfig-cfg-branch")}</g>)}
          {pill(CX, CY, CW, "combine_cfg", "ctl", "mfig-cfg-combine")}
        </svg>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
