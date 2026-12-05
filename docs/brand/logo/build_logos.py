"""Build the L · Lens logo SVGs from the site's own Bricolage Grotesque 800.

The letters become plain SVG paths, so the files need no font: a favicon or a logo
file can't load the site's web fonts.

Writes:
  app/icon.svg                             favicon: a dark "d" in the red lens on #0d0c0c
  docs/brand/logo/wordmark-on-dark.svg     "develysverse." in off-white, red full stop
  docs/brand/logo/wordmark-on-light.svg    the same in near-black, for light backgrounds

Run from the repo root, in a throwaway virtual env with the tools the font build pins
(docs/brand/fonts/README.md):
  pip install fonttools==4.60.2 brotli==1.2.0
  python3 -I docs/brand/logo/build_logos.py
Then `npm run icons` renders the PNG icons from app/icon.svg.
"""

from pathlib import Path

from fontTools.pens.boundsPen import BoundsPen
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont

FONT = Path("app/fonts/BricolageGrotesque-800-opsz.woff2")

BG = "#0d0c0c"
TEXT = "#f4f1ec"
ACCENT = "#ff4d6d"
ON_ACCENT = "#14060a"


def load(opsz: float) -> TTFont:
    """The font at one optical size (the browser picks it from the font size; here we choose)."""
    return instantiateVariableFont(TTFont(FONT), {"opsz": opsz})


def glyph_path(font: TTFont, char: str, size: float, x: float, baseline: float) -> str:
    """SVG path data for one character at `size` px, its origin at (x, baseline)."""
    glyphs = font.getGlyphSet()
    scale = size / font["head"].unitsPerEm
    pen = SVGPathPen(glyphs, lambda v: f"{v:.2f}".rstrip("0").rstrip("."))
    glyphs[font.getBestCmap()[ord(char)]].draw(TransformPen(pen, (scale, 0, 0, -scale, x, baseline)))
    return pen.getCommands()


def advance(font: TTFont, char: str, size: float) -> float:
    return font["hmtx"][font.getBestCmap()[ord(char)]][0] * size / font["head"].unitsPerEm


def bounds(font: TTFont, char: str, size: float) -> tuple[float, float, float, float]:
    """(xMin, yMin, xMax, yMax) of the glyph at `size` px, y up, origin at the baseline."""
    glyphs = font.getGlyphSet()
    pen = BoundsPen(glyphs)
    glyphs[font.getBestCmap()[ord(char)]].draw(pen)
    scale = size / font["head"].unitsPerEm
    return tuple(v * scale for v in pen.bounds)


def icon() -> str:
    # Large optical size: at 16 px the heavy display cut keeps the counter of the "d" open.
    font = load(72)
    size = 74
    x_min, y_min, x_max, y_max = bounds(font, "d", size)
    # Centre the glyph's ink (not its advance box) in the 100 × 100 lens.
    x = 50 - (x_min + x_max) / 2
    baseline = 50 + (y_min + y_max) / 2
    d = glyph_path(font, "d", size, x, baseline)
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 100 100">\n'
        "  <!-- Built by docs/brand/logo/build_logos.py: Bricolage Grotesque 800 \"d\" in the red lens. -->\n"
        f'  <rect width="100" height="100" fill="{BG}"/>\n'
        f'  <circle cx="50" cy="50" r="42" fill="{ACCENT}"/>\n'
        f'  <path fill="{ON_ACCENT}" d="{d}"/>\n'
        "</svg>\n"
    )


def wordmark(text_colour: str) -> str:
    # The header wordmark: 800, letter-spacing -0.02em, optical size of its 21-24 px size.
    font = load(24)
    size = 100
    tracking = -0.02 * size
    word = "develysverse"
    _, y_min, _, _ = bounds(font, "y", size)
    ascent = max(bounds(font, c, size)[3] for c in word)
    pad = 4
    baseline = ascent + pad
    x = pad
    paths = []
    for char in word:
        paths.append(glyph_path(font, char, size, x, baseline))
        x += advance(font, char, size) + tracking
    period = glyph_path(font, ".", size, x, baseline)
    width = x + bounds(font, ".", size)[2] + pad
    height = baseline - y_min + pad
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width:.0f}" height="{height:.0f}" '
        f'viewBox="0 0 {width:.2f} {height:.2f}">\n'
        "  <!-- Built by docs/brand/logo/build_logos.py: the header wordmark as paths. -->\n"
        f'  <path fill="{text_colour}" d="{" ".join(paths)}"/>\n'
        f'  <path fill="{ACCENT}" d="{period}"/>\n'
        "</svg>\n"
    )


def main() -> None:
    outputs = {
        Path("app/icon.svg"): icon(),
        Path("docs/brand/logo/wordmark-on-dark.svg"): wordmark(TEXT),
        Path("docs/brand/logo/wordmark-on-light.svg"): wordmark(BG),
    }
    for path, svg in outputs.items():
        path.write_text(svg, encoding="utf-8")
        print(f"✓ {path} ({len(svg.encode()) / 1024:.1f} KB)")


if __name__ == "__main__":
    main()
