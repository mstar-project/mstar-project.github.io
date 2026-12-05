# Contributing to the M\* site

The site is static HTML. Only the figures have a build step.

- `index.html` is the home page. `blog/` and `community/` hold the other tabs, and `models/` redirects to the docs.
- `blog.md` holds the launch post's text, and `blog/introducing-m-star/index.html` renders it. Change both together.
- Styles are in `assets/css/` (`base.css` for layout, one file per theme, `figures.css`), scripts in `assets/js/` and images in `assets/img/`.
- The figures are JSX in `figures/`, copied from the docs' snippets. After changing one, or a page's `data-figure` props, run `npm install && npm run build` in `figures/`. It renders each figure into the pages and rebuilds `assets/js/figures.js`. Commit both.

To preview, serve the folder and open http://localhost:8080:

```bash
python3 -m http.server 8080
```

Check both themes with the switch in the top bar, and a narrow window for phones. Then open a pull request.
