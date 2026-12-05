# Contributing to the M\* site

The site is static HTML with no build step.

- `index.html` is the home page. `blog/`, `models/` and `community/` hold the other tabs.
- `blog.md` holds the launch post's text, and `blog/introducing-m-star/index.html` renders it. Change both together.
- Styles are in `assets/css/` (`base.css` for layout, one file per theme), scripts in `assets/js/` and figures in `assets/img/`.

To preview, serve the folder and open http://localhost:8080:

```bash
python3 -m http.server 8080
```

Check both themes with the switch in the top bar, and a narrow window for phones. Then open a pull request.
