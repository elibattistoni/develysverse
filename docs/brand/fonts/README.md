# Fonts

The site uses three self-hosted variable fonts (L · Lens design, 5 December 2026):

| Family | Used for | Served file | Axes kept |
|---|---|---|---|
| Bricolage Grotesque | headlines, titles, wordmark | `BricolageGrotesque-800-opsz.woff2` | weight pinned to 800, width to 100; optical size 12–96 |
| Geist | body text | `Geist-400-600.woff2` | weight 400–600 |
| Geist Mono | labels, nav, tags | `GeistMono-400-500.woff2` | weight 400–500 |

The files are in `public/assets/fonts/`, loaded by `fonts-woff2.css`, next to their OFL licences.
The browser picks the optical size from the font size (`font-optical-sizing: auto`), so large
headlines get the tighter display cut and small ones the text cut, as in the prototype.

## Rebuilding

1. Download the sources from [google/fonts](https://github.com/google/fonts) at the commit in
   `woff2-manifest.json` (paths listed there) and save them as `BricolageGrotesque.ttf`,
   `Geist.ttf` and `GeistMono.ttf` in an empty folder.
2. In a throwaway virtual env: `pip install fonttools==4.60.2 brotli==1.2.0`.
3. `python3 -I docs/brand/fonts/build_fonts.py <source folder> public/assets/fonts`
4. Paste the printed sizes and hashes into `woff2-manifest.json`.

The same sources give byte-identical output. To support other scripts (for example Greek or
Cyrillic), widen `UNICODES` in `build_fonts.py`.
