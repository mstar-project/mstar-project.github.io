// Renders each <div data-figure="..."> in the site's pages to static HTML and bundles
// the script that hydrates them. Run `npm install && npm run build` here after changing
// a figure or a page's figure props, and commit the pages and assets/js/figures.js.
import { build } from "esbuild";
import { readFileSync, writeFileSync, rmSync } from "node:fs";
import { h } from "preact";
import { renderToString } from "preact-render-to-string";

const jsx = { jsx: "automatic", jsxImportSource: "preact", bundle: true, logLevel: "warning" };
await build({ ...jsx, entryPoints: ["entry.jsx"], outfile: "../assets/js/figures.js", format: "iife", minify: true });
await build({ ...jsx, entryPoints: ["figures.jsx"], outfile: ".figures.mjs", format: "esm", platform: "node", packages: "external" });
const { FIGURES } = await import(`./.figures.mjs?${Date.now()}`);
rmSync(".figures.mjs");

const PAGES = ["../index.html", "../blog/introducing-m-star/index.html"];
const MOUNT = /(<div data-figure="(\w+)" data-props='([^']*)'>)[\s\S]*?(<\/div><!-- \/figure -->)/g;
for (const page of PAGES) {
  const html = readFileSync(page, "utf8");
  const out = html.replace(MOUNT, (_, open, name, props, close) => {
    if (!FIGURES[name]) throw new Error(`${page}: no figure named ${name}`);
    return open + renderToString(h(FIGURES[name], JSON.parse(props || "{}"))) + close;
  });
  writeFileSync(page, out);
}
