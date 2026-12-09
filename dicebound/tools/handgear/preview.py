"""Contact sheet of the hand-gear anchors, drawn the way the game draws them (HandGearLayer): to check by eye.

python3 tools/handgear/preview.py <out.png> [class ...] [--grade plain|fine|legend|dagger] [--zoom 2]
Each cell: the original frame, then the bare frame with the gear in hand (a red dot marks the grip).
"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
DATA = json.load(open(os.path.join(ROOT, 'src', 'data', 'game', 'handGear.json')))
manifest = json.load(open(os.path.join(ROOT, 'assets', 'manifest.json')))['frames']
pages = {}
POSES = ['idle', 'attack', 'hurt', 'victory']
WEAPON = {'warrior': 'sword', 'archer': 'bow', 'mage': 'staff', 'cleric': 'staff'}


def frame(fid):
    f = manifest[fid]
    if f['atlas'] not in pages:
        pages[f['atlas']] = Image.open(os.path.join(ROOT, 'assets', f['atlas'])).convert('RGBA')
    return pages[f['atlas']].crop((f['x'], f['y'], f['x'] + f['w'], f['y'] + f['h']))


def place(canvas, pid, anchor, scale):
    img = frame(pid)
    spec = DATA['pieces'][pid]
    fy = spec['y'] if spec['y'] is not None else anchor.get('along', 0.5)
    pvx, pvy = spec['x'] * img.width, fy * img.height
    rot = math.radians(anchor['angle'] + 90)
    c, s = math.cos(rot), math.sin(rot)
    gx, gy = anchor['x'], anchor['y']
    data = (c / scale, s / scale, pvx - (c * gx + s * gy) / scale, -s / scale, c / scale, pvy - (-s * gx + c * gy) / scale)
    layer = img.transform(canvas.size, Image.AFFINE, data, resample=Image.BILINEAR)
    canvas.alpha_composite(layer)


def compose(cls, t, pose, grade, hand):
    fid = f'char_{cls}_t{t}_{pose}'
    entry = DATA['frames'][fid]
    scale = DATA['classes'][cls]['scale']
    bare = frame(f'char_{cls}_t{t}_bare_{pose}')
    canvas = Image.new('RGBA', bare.size, (0, 0, 0, 0))
    weapon = WEAPON[cls]
    wid = f'gear_{cls}_dagger' if grade == 'dagger' else f'gear_{cls}_{weapon}_{grade}'
    if cls == 'archer' and pose == 'attack' and grade != 'dagger':
        wid += '_drawn'
    parts = []
    if 'shield' in entry:
        parts.append((f'gear_{cls}_shield_{"plain" if grade == "dagger" else grade}', entry['shield']))
    parts.append((wid, entry['weapon']))
    if 'arrow' in entry and grade != 'dagger':
        parts.append(('gear_archer_arrow', entry['arrow']))
    for pid, a in parts:
        if not a.get('front', True):
            place(canvas, pid, a, scale)
    canvas.alpha_composite(bare)
    for pid, a in parts:
        if a.get('front', True):
            place(canvas, pid, a, scale)
    w = entry['weapon']
    if w.get('front', True):
        # The fist over the grip: a patch of the bare frame laid back on top.
        x0, y0 = int(w['x'] - hand), int(w['y'] - hand)
        patch = bare.crop((x0, y0, x0 + hand * 2, y0 + hand * 2))
        canvas.alpha_composite(patch, (x0, y0))
    return canvas, (w['x'], w['y'])


def main():
    args = sys.argv[1:]
    out = args.pop(0)
    grade = 'plain'
    zoom = 2
    if '--grade' in args:
        i = args.index('--grade')
        grade = args[i + 1]
        del args[i:i + 2]
    if '--zoom' in args:
        i = args.index('--zoom')
        zoom = int(args[i + 1])
        del args[i:i + 2]
    classes = args or ['warrior', 'archer', 'mage', 'cleric']
    cell = 256 * zoom
    sheet = Image.new('RGBA', (cell * 8, cell * 3 * len(classes)), (58, 62, 72, 255))
    dr = ImageDraw.Draw(sheet)
    for ci, cls in enumerate(classes):
        hand = DATA['classes'][cls].get('hand', 8)
        for t in (1, 2, 3):
            for pi, pose in enumerate(POSES):
                y = (ci * 3 + t - 1) * cell
                x = pi * 2 * cell
                orig = frame(f'char_{cls}_t{t}_{pose}').resize((cell, cell), Image.NEAREST)
                comp, (gx, gy) = compose(cls, t, pose, grade, hand)
                sheet.alpha_composite(orig, (x, y))
                sheet.alpha_composite(comp.resize((cell, cell), Image.NEAREST), (x + cell, y))
                dr.ellipse([x + cell + gx * zoom - 3, y + gy * zoom - 3, x + cell + gx * zoom + 3, y + gy * zoom + 3], fill=(255, 0, 0, 255))
                dr.text((x + 4, y + 4), f'{cls} t{t} {pose}', fill=(255, 255, 255, 255))
    sheet.save(out)


if __name__ == '__main__':
    main()
