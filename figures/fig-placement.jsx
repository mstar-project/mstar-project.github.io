// Adapted from mstar's docs/mintlify/snippets/fig-placement.jsx. The site shows one row per GPU and the serve
// command in place of the YAML.
import { useState } from "preact/hooks";

// Four BAGEL deployments from the configs directory, one at a time. Styles are in figures.css (.mfig).
export const PlacementFigure = ({ caption }) => {
  const encoders = [["vit_encoder", "enc"], ["vae_encoder", "enc"], ["vae_decoder", "dec"]];
  const configs = [
    { key: "single", label: "One GPU", file: "bagel_single_gpu.yaml", gpus: [[...encoders, ["LLM", "llm"]], [], []], notes: [] },
    { key: "split", label: "LLM on its own GPU", file: "bagel.yaml", gpus: [encoders, [["LLM", "llm"]], []], notes: [] },
    {
      key: "pd",
      label: "Prefill and decode disaggregated",
      file: "bagel_pd_disaggregated.yaml",
      gpus: [[...encoders, ["LLM", "llm"]], [["LLM", "llm"]], []],
      notes: ["prefill", "decode and denoise"],
    },
    {
      key: "cfg",
      label: "CFG parallel",
      file: "bagel_cfg_parallel.yaml",
      gpus: [[...encoders, ["LLM", "llm"], ["combine_cfg", "ctl"]], [["LLM_cfg_text", "llm"]], [["LLM_cfg_img", "llm"]]],
      notes: [null, "text guidance", "image guidance"],
    },
  ];
  const [which, setWhich] = useState("single");

  return (
    <figure className="mfig-wrap mfig-placement">
      <div className="mfig">
        <div className="mfig-tabs" role="tablist" aria-label="Deployment">
          {configs.map((c) => (
            <button key={c.key} type="button" role="tab" aria-selected={c.key === which} onClick={() => setWhich(c.key)}>
              {c.label}
            </button>
          ))}
        </div>
        {/* Every deployment is drawn in the same grid cell and only the chosen one is visible, so the
            figure keeps the height of the tallest and the page below it doesn't move. */}
        <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)" }}>
          {configs.map((config) => {
            const used = config.gpus.map((n, i) => (n.length ? i : null)).filter((i) => i !== null);
            return (
              <div
                key={config.key}
                aria-hidden={config.key !== which}
                style={{ gridArea: "1 / 1", minWidth: 0, visibility: config.key === which ? "visible" : "hidden" }}
              >
                <div className="mfig-gpus">
                  {config.gpus.map((nodes, gpu) => (
                    <div key={gpu} className="mfig-gpu" data-idle={nodes.length ? undefined : ""}>
                      <span className="mfig-gpu-label">GPU {gpu}</span>
                      <div className="mfig-gpu-nodes">
                        {nodes.map(([name, role]) => (
                          <span key={name} className="mfig-node" data-role={role}>{name}</span>
                        ))}
                        {!nodes.length && <span className="mfig-muted">idle</span>}
                        {config.notes[gpu] && <span className="mfig-muted mfig-gpu-note">{config.notes[gpu]}</span>}
                      </div>
                    </div>
                  ))}
                </div>
                <pre className="mfig-cmd"><code>mstar serve bagel <span className="mfig-nowrap">--config</span> <span className="mfig-nowrap">configs/{config.file}</span> <span className="mfig-nowrap">--gpus {used.join(",")}</span></code></pre>
              </div>
            );
          })}
        </div>
      </div>
      {caption && <figcaption className="mfig-caption">{caption}</figcaption>}
    </figure>
  );
};
