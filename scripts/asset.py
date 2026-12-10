#!/usr/bin/env python3
"""Prepare a supplied image as a section asset (WebP by default).

  scripts/asset.py <source> <dest> [--trim] [--crop x,y,w,h] [--max-width N] [--quality 88]

  --trim       cut away transparent margins (pixels with alpha <= 200 count as empty,
               so soft fringes and shadows do not hold the box open)
  --crop       crop first, in source pixels
  --max-width  downscale if wider
Prints the final size, for the <img width height> attributes.
"""
import argparse, pathlib
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument('source'); p.add_argument('dest')
p.add_argument('--trim', action='store_true'); p.add_argument('--crop')
p.add_argument('--max-width', type=int); p.add_argument('--quality', type=int, default=88)
a = p.parse_args()

im = Image.open(a.source)
if a.crop:
    x, y, w, h = map(int, a.crop.split(','))
    im = im.crop((x, y, x + w, y + h))
if a.trim and 'A' in im.getbands():
    solid = im.getchannel('A').point(lambda v: 255 if v > 200 else 0)
    box = solid.getbbox()
    if box:
        im = im.crop(box)
        print('trimmed to source box', box)
if a.max_width and im.width > a.max_width:
    im = im.resize((a.max_width, round(im.height * a.max_width / im.width)), Image.LANCZOS)

dest = pathlib.Path(a.dest)
dest.parent.mkdir(parents=True, exist_ok=True)
im.save(dest, quality=a.quality, method=6) if dest.suffix == '.webp' else im.save(dest)
print(f'{dest}  {im.width}x{im.height}  {dest.stat().st_size // 1024} KB')
