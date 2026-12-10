#!/usr/bin/env python3
"""Compare a page screenshot with its reference.

  scripts/compare.py <name> <reference> [--box x,y,w,h] [--top N] [--width 1440] [--zoom x,y,w,h ...]

  --box    the part of the reference that corresponds to the page (default: all)
  --top    page y (px at --width) that the top of the reference box lines up with
  --width  which screenshot to use: .shots/<name>/<width>.png
  --zoom   region in page pixels to enlarge as an extra reference/mine pair (repeatable)

Writes .shots/<name>/compare.png: reference (top left), mine (bottom left) and a
50% overlay of the two (right). Misaligned elements show up doubled in the overlay.
"""
import argparse, pathlib
from PIL import Image

p = argparse.ArgumentParser()
p.add_argument('name'); p.add_argument('reference')
p.add_argument('--box'); p.add_argument('--top', type=int, default=0)
p.add_argument('--width', type=int, default=1440)
p.add_argument('--zoom', action='append', default=[])
a = p.parse_args()

shots = pathlib.Path(__file__).resolve().parent.parent / '.shots' / a.name
ref = Image.open(a.reference).convert('RGB')
if a.box:
    x, y, w, h = map(int, a.box.split(','))
    ref = ref.crop((x, y, x + w, y + h))
scale = a.width / ref.width
page_h = round(ref.height * scale)

mine = Image.open(shots / f'{a.width}.png').convert('RGB')
view = Image.new('RGB', (a.width, page_h), 'magenta')  # magenta = page shorter than reference
view.paste(mine.crop((0, a.top, a.width, min(mine.height, a.top + page_h))), (0, 0))
ref_up = ref.resize((a.width, page_h), Image.LANCZOS)

cell_w = 960
cell_h = round(page_h * cell_w / a.width)
fit = lambda im: im.resize((cell_w, cell_h), Image.LANCZOS)
sheet = Image.new('RGB', (cell_w * 2 + 8, cell_h * 2 + 8), 'blue')
sheet.paste(fit(ref_up), (0, 0))
sheet.paste(fit(view), (0, cell_h + 8))
sheet.paste(fit(Image.blend(ref_up, view, 0.5)), (cell_w + 8, 0))
sheet.save(shots / 'compare.png')
print(shots / 'compare.png', f'(scale {scale:.4f}: 1 reference px = {scale:.3f} page px)')

for index, zone in enumerate(a.zoom):
    x, y, w, h = map(int, zone.split(','))
    box = (x, y - a.top, x + w, y - a.top + h)
    factor = min(3, 1900 / w)
    size = (round(w * factor), round(h * factor))
    pair = Image.new('RGB', (size[0], size[1] * 2 + 8), 'blue')
    pair.paste(ref_up.crop(box).resize(size, Image.LANCZOS), (0, 0))
    pair.paste(view.crop(box).resize(size, Image.LANCZOS), (0, size[1] + 8))
    path = shots / f'zoom-{index + 1}.png'
    pair.save(path)
    print(path)
