"""Build the site's WOFF2 fonts from the google/fonts variable TTFs.

Usage: python3 -I build_fonts.py <folder with the source TTFs> <output folder>
Needs fontTools 4.60.2 and brotli 1.2.0 (e.g. in a throwaway virtual env).
See README.md in this folder for where the sources come from.
The output is reproducible: the same sources give byte-identical files.
"""

import hashlib
import json
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

# Latin, plus the arrows the design uses (← ↑ → ↓ ↗ ...).
UNICODES = (
    "U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,"
    "U+0329,U+2000-206F,U+20AC,U+2122,U+2190-2199,U+2212,U+2215,U+FEFF,U+FFFD"
)

# (source, target, axes): a number pins an axis, a (min, max) pair keeps a narrower range.
JOBS = [
    ("BricolageGrotesque.ttf", "BricolageGrotesque-800-opsz.woff2", {"wght": 800, "wdth": 100, "opsz": (12, 96)}),
    ("Geist.ttf", "Geist-400-600.woff2", {"wght": (400, 600)}),
    ("GeistMono.ttf", "GeistMono-400-500.woff2", {"wght": (400, 500)}),
]


def sha256(path):
    with open(path, "rb") as f:
        return hashlib.sha256(f.read()).hexdigest()


def subset_options():
    opts = subset.Options()
    opts.flavor = "woff2"
    opts.drop_tables = []
    opts.hinting = True
    opts.glyph_names = True
    opts.legacy_kern = True
    opts.prune_unicode_ranges = False
    opts.prune_codepage_ranges = False
    opts.layout_features = ["*"]
    opts.name_IDs = ["*"]
    opts.name_languages = ["*"]
    opts.notdef_outline = True
    return opts


def main(src, out):
    report = []
    for source, target, axes in JOBS:
        source_path, target_path = os.path.join(src, source), os.path.join(out, target)
        # recalcTimestamp=False keeps the source's head.modified, so builds are reproducible.
        font = TTFont(source_path, recalcTimestamp=False)
        font = instancer.instantiateVariableFont(font, axes, updateFontNames=False)
        # Subsetting straight after instancing fails (KeyError in gvar): save and reload first.
        instance_path = target_path + ".instance.ttf"
        font.save(instance_path)
        font = TTFont(instance_path, recalcTimestamp=False)
        subsetter = subset.Subsetter(subset_options())
        subsetter.populate(unicodes=subset.parse_unicodes(UNICODES))
        subsetter.subset(font)
        font.flavor = "woff2"
        font.save(target_path)
        os.remove(instance_path)
        report.append(
            {
                "source": source,
                "axes": {k: list(v) if isinstance(v, tuple) else v for k, v in axes.items()},
                "target": target,
                "sourceBytes": os.path.getsize(source_path),
                "targetBytes": os.path.getsize(target_path),
                "sourceSha256": sha256(source_path),
                "targetSha256": sha256(target_path),
            }
        )
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
