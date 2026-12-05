# M\*™ project website and blog

Source for the public landing page and blog post for **M\*** ("M-star"), a universal serving system for
composite, any-to-any multimodal models.

> **M\*: A Modular, Extensible Serving System for Multimodal Models**
> [Paper](https://arxiv.org/abs/2606.12688) · [Code](https://github.com/mstar-project/mstar) · [Docs](https://docs.m-star.org/)

This is a static site. The pages need no build, so serve the folder:

```bash
python3 -m http.server 8080   # → http://localhost:8080
```

## Repository layout

| Path | Purpose |
|------|---------|
| `index.html` | Home page. The switch in the top bar picks light, dark or the device's theme. |
| `blog/` | Blog index (`blog/index.html`) and posts, one folder each. The launch post is `blog/introducing-m-star/index.html`. |
| `community/` | The Community tab. The Docs and Models tabs link to [docs.m-star.org](https://docs.m-star.org/), and `models/` redirects there. |
| `blog.md` | The launch post as portable Markdown, and the **canonical text** (mirrors `blog/introducing-m-star/index.html`). |
| `assets/css/` | Layout (`base.css`), the light and dark themes (`theme-minimal.css`, `theme-bold.css`) and the figure styles (`figures.css`). |
| `figures/` | The figures as JSX, the same components the docs use, and the script that renders them into the pages. |
| `assets/js/` | The theme switcher, reveal-on-scroll, the copy buttons on code blocks and the bundle that makes the figures interactive (`figures.js`, built from `figures/`). |
| `assets/fonts/` | Inter, self-hosted (SIL Open Font License). |
| `assets/img/` | Figures: concept diagrams, result charts, and sample outputs. |
| `assets/icons/`, `favicon.ico`, `site.webmanifest` | Favicons and home-screen icons.|

## Editing the post

The prose lives in **`blog.md`**, the single source of truth for text and figure placement.
`blog/introducing-m-star/index.html` is the styled rendering of that same content. Small wording fixes can be made in both; larger
edits are made in `blog.md` and then ported into the post page. See `CONTRIBUTING.md` for how we collaborate.

## License

[Apache License 2.0](LICENSE).
