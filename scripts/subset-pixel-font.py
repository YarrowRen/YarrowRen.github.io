#!/usr/bin/env python3
"""Build the Fusion Pixel UI WOFF2 with fonttools[woff]."""
import argparse
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
modules = [
    "src/pages/index.astro",
    "src/pages/404.astro",
    "src/data/profile.ts",
    "src/lib/pixel-journey/manifest.json",
    "src/lib/pixel-journey/drops.ts",
    "src/scripts/pixel-world-controls.ts",
    "src/scripts/train-entry.ts",
    "src/scripts/pixel-backpack.ts",
    "src/scripts/pixel-gallery.ts",
    "src/components/command/CommandPalette.tsx",
    "src/components/command/navigation.ts",
    *[str(path.relative_to(root)) for path in sorted((root / "src/components/pixel-ui").glob("*.astro"))],
]
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("source", type=Path, help="Fusion Pixel 12px proportional zh-Hans TTF")
args = parser.parse_args()

chars = set(chr(i) for i in range(32, 127))
chars.update("·—–…←→↑↓↗‹›「」《》【】（），。！？：；、＆×％＃")
for module in modules:
    source = (root / module).read_text()
    chars.update(re.findall(r"[\u2e80-\u9fff\uff00-\uffef]", source))

font = TTFont(args.source, recalcTimestamp=False)
cmap = font.getBestCmap()
codepoints = sorted(ord(char) for char in chars if ord(char) in cmap)
options = subset.Options()
options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14, 16, 17]
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=codepoints)
subsetter.subset(font)
font.flavor = "woff2"
output = root / "public/fonts/fusion-pixel-12px-ui.woff2"
font.save(output)
print(f"{output.relative_to(root)}: {len(codepoints)} code points, {output.stat().st_size:,} bytes")
