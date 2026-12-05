# M\*™ project website and blog

Source for the public landing page and blog post for **M\*** ("M-star"), a universal serving system for
composite, any-to-any multimodal models.

> **M\*: A Modular, Extensible Serving System for Multimodal Models**
> [Paper](https://arxiv.org/abs/2606.12688) · [Code](https://github.com/mstar-project/mstar) · [Docs](https://docs.m-star.org/)

This is a **self-contained static site**: no build step, no dependencies. Open `index.html` in a browser,
or serve the folder:

```bash
python3 -m http.server 8080   # → http://localhost:8080
```

## Repository layout

| Path | Purpose |
|------|---------|
| `index.html` | Home page: banner, one card per tab, and "Get the code". Two color themes (Minimal / Bold) via the toggle in the top bar. |
| `blog/` | Blog index (`blog/index.html`) and posts, one folder each. The launch post is `blog/introducing-m-star/index.html`. |
| `models/`, `community/` | The Models and Community tabs. The Docs tab links to [docs.m-star.org](https://docs.m-star.org/). |
| `blog.md` | The launch post as portable Markdown, and the **canonical text** (mirrors `blog/introducing-m-star/index.html`). |
| `assets/css/` | Design system (`base.css`) + the two themes (`theme-minimal.css`, `theme-bold.css`). |
| `assets/js/` | Theme switcher + lightweight diagram animations (no external dependencies). |
| `assets/img/` | Figures: concept diagrams, result charts, and sample outputs. |
| `assets/icons/`, `favicon.ico`, `site.webmanifest` | Favicons and home-screen icons.|

## Editing the post

The prose lives in **`blog.md`**, the single source of truth for text and figure placement.
`blog/introducing-m-star/index.html` is the styled, animated rendering of that same content. Small wording fixes can be made in both; larger
edits are made in `blog.md` and then ported into the post page. See `CONTRIBUTING.md` for how we collaborate.

## License

[Apache License 2.0](LICENSE).
