# M\*™ website and blog

Source for [m-star.org](https://m-star.org/), the website and blog of **M\*** ("M-star"), an open-source serving
engine that runs each multimodal model as a graph of its component parts, so text, speech, image, video and robot
models share one engine.

[Website](https://m-star.org/) · [Paper (arXiv)](https://arxiv.org/abs/2606.12688) · [Code](https://github.com/mstar-project/mstar) · [Docs](https://docs.m-star.org/) · [Discord](https://discord.gg/9J2NgcHGPq)

## Preview locally

The site is static HTML, so serve the folder:

```bash
python3 -m http.server 8080   # then open http://localhost:8080
```

Check both themes with the switch in the top bar, and a narrow window for phones.

## Repository layout

| Path | What it is |
|------|------------|
| `index.html` | Home page. |
| `blog/` | The Blog tab: the list of posts (`blog/index.html`) and one folder per post. The launch post is `blog/introducing-m-star/`. |
| `blog.md` | A Markdown copy of the launch post, for reposting on other blogs. |
| `community/` | The Community tab. |
| `models/` | Redirects to the models page in the docs. The Docs and Models tabs link to [docs.m-star.org](https://docs.m-star.org/). |
| `assets/css/` | Layout (`base.css`), the light and dark themes (`theme-minimal.css`, `theme-bold.css`) and the figure styles (`figures.css`). |
| `assets/js/` | The theme switch, reveal-on-scroll, the copy buttons, and `figures.js`, the built bundle that makes the figures interactive. |
| `figures/` | The interactive figures as JSX (the same components the docs use) and the script that builds them. |
| `assets/img/` | Images: concept diagrams, result charts and sample outputs. |
| `assets/fonts/` | Inter, self-hosted. |
| `assets/icons/`, `favicon.ico`, `site.webmanifest` | Favicons and home-screen icons, from the M\* brand kit. |
| `sitemap.xml`, `robots.txt` | For search engines. |
| `CNAME`, `.nojekyll` | GitHub Pages settings: the custom domain (m-star.org), and serving the files as they are, without Jekyll. |
| `mstar.pdf` | The paper PDF from launch. The site now links to arXiv instead. |

## Editing

- **Text and layout:** edit the HTML and refresh. There is no build step.
- **Figures:** the interactive figures need [Node.js](https://nodejs.org/). After changing a file in `figures/`, or a
  page's `data-figure` props, run the command below. It renders each figure into the pages and rebuilds
  `assets/js/figures.js`; commit both.

  ```bash
  cd figures && npm install && npm run build
  ```

- **The launch post:** change `blog/introducing-m-star/index.html` and `blog.md` together.
- **Naming:** write the project as **M\*** or **M-star**, and as **m-star** only in URLs and file names. Put ™ on
  the first mention of M\* on each page.

See [CONTRIBUTING.md](CONTRIBUTING.md) for how to send changes.

## Adding a blog post

1. Copy `blog/introducing-m-star/` to `blog/<slug>/`, with a short lowercase slug and no date, and replace the content.
2. In its `<head>`, update the title, description, `canonical` and `og:` tags, and the dates.
3. Add it to the top of the list in `blog/index.html`.
4. Add its URL to `sitemap.xml`.
5. If it has an interactive figure, add the page to `PAGES` in `figures/build.mjs` and rebuild the figures.

### Post dates

A post shows the day it was published, such as "June 11, 2026", and that date never changes. When an edit
changes facts, numbers or commands, the post also shows "Updated" with that day. Wording, style and link fixes
don't count. Keep the dates the same everywhere they appear:

- the post's header and its entry in `blog/index.html`, inside `<time datetime="2026-06-11">` tags;
- the post's `<head>`: `article:published_time`, `article:modified_time`, and `datePublished` and `dateModified`
  in the JSON-LD block.

## License

[Apache License 2.0](LICENSE). The Inter font is under the [SIL Open Font License](assets/fonts/LICENSE-Inter.txt).
