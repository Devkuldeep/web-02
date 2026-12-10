#!/usr/bin/env python3
"""Inspect a reference image: zoomed crops and colour samples.

  scripts/ref.py <image> [--box x,y,w,h ...] [--zoom 3] [--pick x,y ...] [--edges]

  --box    region to enlarge (repeatable); saved to .shots/_ref/
  --pick   print the hex colour at a point (repeatable)
  --edges  print where the dominant content block starts and ends, by finding
           rows/columns whose colour differs from the image's corner colour
All coordinates are in pixels of the reference image.
"""
import argparse, pathlib
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument('image')
p.add_argument('--box', action='append', default=[])
p.add_argument('--zoom', type=float, default=3)
p.add_argument('--pick', action='append', default=[])
p.add_argument('--edges', action='store_true')
a = p.parse_args()

im = Image.open(a.image).convert('RGB')
print(f'size {im.width}x{im.height}')
out = pathlib.Path(__file__).resolve().parent.parent / '.shots' / '_ref'
out.mkdir(parents=True, exist_ok=True)

for point in a.pick:
    x, y = map(int, point.split(','))
    print(f'pick {x},{y}  #%02x%02x%02x' % im.getpixel((x, y)))

if a.edges:
    px, corner = im.load(), im.getpixel((2, 2))
    far = lambda c: sum(abs(c[i] - corner[i]) for i in range(3)) > 24
    cols = [x for x in range(im.width) if sum(far(px[x, y]) for y in range(0, im.height, 4)) > im.height / 16]
    rows = [y for y in range(im.height) if sum(far(px[x, y]) for x in range(0, im.width, 4)) > im.width / 16]
    if cols and rows:
        print(f'edges x {cols[0]}..{cols[-1]}  y {rows[0]}..{rows[-1]}  (box {cols[0]},{rows[0]},{cols[-1]-cols[0]+1},{rows[-1]-rows[0]+1})')

for box in a.box:
    x, y, w, h = map(int, box.split(','))
    crop = im.crop((x, y, x + w, y + h)).resize((round(w * a.zoom), round(h * a.zoom)), Image.LANCZOS)
    path = out / f'{pathlib.Path(a.image).stem}-{x}-{y}-{w}-{h}.png'
    crop.save(path)
    print(path)
