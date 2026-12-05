// Hydrates the figures that build.mjs rendered into the pages, so the interactive ones work.
import { h, hydrate } from "preact";
import { FIGURES } from "./figures.jsx";

document.querySelectorAll("[data-figure]").forEach((el) => {
  const Figure = FIGURES[el.dataset.figure];
  if (Figure) hydrate(h(Figure, JSON.parse(el.dataset.props || "{}")), el);
});
