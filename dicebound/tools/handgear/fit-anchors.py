"""Hand-gear anchors (art pack 27): where each hero frame holds its weapon (and the warrior his shield).

Run after `npm run assets`:  python3 tools/handgear/fit-anchors.py   (needs Pillow with WebP + numpy; a few minutes)
Writes tools/handgear/fitted.json (the raw fit) and src/data/game/handGear.json (fit + overrides.json).
After editing overrides.json only:  python3 tools/handgear/fit-anchors.py --merge   (instant)

How: a hero's original frame minus its bare frame (pack 27 lines the two up pixel for pixel) leaves the weapon,
the shield and the effects. The plain piece of that class is fitted onto that difference: every angle and a few
scales, the best translation from an FFT cross-correlation (a piece pixel on the difference scores +1, elsewhere a
penalty). The fitted transform gives the grip point (the piece's grip from pieces.json), the angle and, for a
staff, how far along it the hand holds it. Whether the weapon is in front of the body: where the fitted piece
covers the bare body, does the original show the weapon (in front) or the body (behind)? Poses the edit redrew
(the hands moved) cannot be fitted this way: tools/handgear/overrides.json replaces any field by hand and wins.
"""
import json
import os
import sys

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
OUT = os.path.join(ROOT, 'src', 'data', 'game', 'handGear.json')
OVERRIDES = os.path.join(HERE, 'overrides.json')
FITTED = os.path.join(HERE, 'fitted.json')
PIECES = {k: v for k, v in json.load(open(os.path.join(HERE, 'pieces.json'))).items() if not k.startswith('_')}
CLASSES = ['warrior', 'archer', 'mage', 'cleric']
POSES = ['idle', 'attack', 'hurt', 'victory']
FRAME = 256
# A pixel is part of the difference when its colour moved this far (RGB distance) or the bare frame is empty there.
DIFF_COLOR = 120
# Score of a piece pixel landing off the difference (on the body, the hand or empty space).
MISS = -0.6
ANGLE_STEP = 3
# Pieces are cut at their hero sheet's own scale (manifest `native x0.55` = char_warrior's 0.55), and pack 27 drew
# them at the size they have in the hand, so 1 is right. A free scale fit drifts onto slash trails and colour shifts.
SCALES = [1.0]
# The weapon-light anchors (spriteAnchors.json, set by hand on the original frames) give the rough angle: the fit
# looks this far either side of it, so a sword is never fitted upside down onto its slash trail.
PRIOR_SPREAD = 45
# The weapon fitted per class (the archer's attack pose holds the drawn bow).
WEAPON = {'warrior': 'sword_plain', 'archer': 'bow_plain', 'mage': 'staff_plain', 'cleric': 'staff_plain'}
DRAWN = {'archer': 'bow_plain_drawn'}
# Ignore the fist itself when judging front/behind: this radius (frame px) around the grip.
FIST_R = 9
# Too little body under the piece to judge: these many px; then the weapon is drawn in front.
JUDGE_MIN = 25
# A staff's grip is looked for between these shares of its height (the head and the butt are never held).
ALONG_MIN, ALONG_MAX = 0.25, 0.9
# Half-size (frame px) of the patch of the bare frame laid back over a weapon drawn in front: the fist around the grip.
HAND = {'warrior': 9, 'archer': 9, 'mage': 8, 'cleric': 8}

ANCHORS = json.load(open(os.path.join(ROOT, 'src', 'data', 'game', 'spriteAnchors.json')))['frames']
manifest = json.load(open(os.path.join(ROOT, 'assets', 'manifest.json')))
pages = {}


def frame(fid):
    f = manifest['frames'][fid]
    if f['atlas'] not in pages:
        pages[f['atlas']] = np.array(Image.open(os.path.join(ROOT, 'assets', f['atlas'])).convert('RGBA')).astype(np.int32)
    return pages[f['atlas']][f['y']:f['y'] + f['h'], f['x']:f['x'] + f['w']]


def piece(pid):
    return frame(pid)[..., 3] > 128


def diff_mask(orig, bare):
    color = np.sqrt(((orig[..., :3] - bare[..., :3]) ** 2).sum(-1))
    return (orig[..., 3] > 128) & ((bare[..., 3] < 128) | (color > DIFF_COLOR))


def rotated(mask, angle, scale):
    """The piece mask turned so its up axis points at `angle` (deg, screen, -90 = up) and scaled, around its centre."""
    h, w = mask.shape
    rot = np.deg2rad(angle + 90)
    c, s = np.cos(rot), np.sin(rot)
    half = int(np.ceil(np.hypot(w, h) * scale / 2)) + 1
    v, u = np.mgrid[-half:half + 1, -half:half + 1].astype(np.float64)
    px = (c * u + s * v) / scale + w / 2
    py = (-s * u + c * v) / scale + h / 2
    xi, yi = np.floor(px).astype(int), np.floor(py).astype(int)
    inside = (xi >= 0) & (yi >= 0) & (xi < w) & (yi < h)
    out = np.zeros(u.shape, bool)
    out[inside] = mask[yi[inside], xi[inside]]
    return out, half


def fit(target, piece_mask, angles, scales):
    """Best (score, angle, scale, centre x, centre y) of the piece over the target mask."""
    pad = 512
    off = (pad - FRAME) // 2
    weights = np.full((pad, pad), MISS)
    weights[off:off + FRAME, off:off + FRAME] = np.where(target, 1.0, MISS)
    wf = np.fft.rfft2(weights)
    best = None
    for scale in scales:
        for angle in angles:
            rmask, half = rotated(piece_mask, angle, scale)
            m = np.zeros((pad, pad))
            m[:rmask.shape[0], :rmask.shape[1]] = rmask
            corr = np.fft.irfft2(wf * np.conj(np.fft.rfft2(m)), s=(pad, pad))
            k = int(np.argmax(corr))
            if best is None or corr.flat[k] > best[0]:
                best = (corr.flat[k], angle, scale, k % pad - off + half, k // pad - off + half)
    return best


def prior_angle(fid):
    """Tip direction from the weapon-light anchor; a bow's light runs down its limb, its up axis is the other way."""
    w = ANCHORS.get(fid, {}).get('weapon')
    if not w:
        return None
    a = w['angle']
    return a - 180 if a > 0 else a


def solve(target, piece_mask, coarse, scales, spread=PRIOR_SPREAD):
    angles = list(range(coarse - spread, coarse + spread + 1, ANGLE_STEP if spread > 20 else 2))
    s, a, sc, cx, cy = fit(target, piece_mask, angles, scales)
    s, a, sc, cx, cy = fit(target, piece_mask, list(range(a - 3, a + 4)), [sc])
    return {'angle': a, 'scale': sc, 'cx': cx, 'cy': cy, 'score': s}


def placed_mask(piece_mask, r):
    rmask, half = rotated(piece_mask, r['angle'], r['scale'])
    out = np.zeros((FRAME, FRAME), bool)
    ys, xs = np.nonzero(rmask)
    xs, ys = xs - half + int(round(r['cx'])), ys - half + int(round(r['cy']))
    ok = (xs >= 0) & (ys >= 0) & (xs < FRAME) & (ys < FRAME)
    out[ys[ok], xs[ok]] = True
    return out


def piece_pivot(pid, mask, along):
    """Grip point of a piece in its own px: the hand-set height (or the frame's `along`), x from the pixels at that height."""
    spec = PIECES[pid]
    h, w = mask.shape
    fy = spec['y'] if spec['y'] is not None else along
    if 'x' in spec:
        return spec['x'] * w, fy * h
    band = mask[max(0, int(fy * h) - 2):int(fy * h) + 3].copy()
    band[:, :int(spec.get('skipLeft', 0) * w)] = False
    xs = np.nonzero(band)[1]
    return (float(xs.mean()) + 0.5 if len(xs) else w / 2), fy * h


def to_frame(r, mask, px, py):
    """A point of the piece (its own px) -> frame px under the fitted transform."""
    h, w = mask.shape
    a = np.deg2rad(r['angle'])
    dx, dy = (px - w / 2) * r['scale'], (py - h / 2) * r['scale']
    return r['cx'] - dx * np.sin(a) - dy * np.cos(a), r['cy'] + dx * np.cos(a) - dy * np.sin(a)


def staff_along(r, mask, bare, target):
    """Where a staff is held: along its axis, the longest stretch something covers it (bare opaque, original not the staff)."""
    h, w = mask.shape
    lo, hi = int(h * ALONG_MIN), int(h * ALONG_MAX)
    best, run, start, mid = 0, 0, 0, 0.5
    for k in range(lo, hi + 1):
        x, y = to_frame(r, mask, w / 2, k + 0.5)
        xi, yi = int(round(x)), int(round(y))
        covered = k < hi and 0 <= xi < FRAME and 0 <= yi < FRAME and bare[yi, xi, 3] > 128 and not target[yi, xi]
        if covered:
            start = k if run == 0 else start
            run += 1
        else:
            if run > best:
                best, mid = run, (start + run / 2) / h
            run = 0
    return round(mid, 3)


def describe(r, pid, along, bare, target):
    mask = piece(pid)
    px, py = piece_pivot(pid, mask, along)
    gx, gy = to_frame(r, mask, px, py)
    m = placed_mask(mask, r)
    yy, xx = np.mgrid[0:FRAME, 0:FRAME]
    under = m & (bare[..., 3] > 128) & ((xx - gx) ** 2 + (yy - gy) ** 2 > FIST_R ** 2)
    front = True if under.sum() < JUDGE_MIN else bool(target[under].mean() > 0.5)
    return {'x': round(float(gx), 1), 'y': round(float(gy), 1), 'angle': int(r['angle']), 'front': front}, m


def merge(fitted):
    """The fit with the hand overrides laid over it: what the game reads."""
    overrides = json.load(open(OVERRIDES)) if os.path.exists(OVERRIDES) else {}
    out = json.loads(json.dumps(fitted))
    for cls, fields in overrides.get('_classes', {}).items():
        out['classes'][cls] = {**out['classes'][cls], **fields}
    for fid, pieces in overrides.items():
        if fid.startswith('_'):
            continue
        entry = out['frames'][fid]
        for key, fields in pieces.items():
            if fields is None:
                entry.pop(key, None)
            else:
                entry[key] = {**entry.get(key, {}), **fields}
    with open(OUT, 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')
    print(f'wrote {OUT}')


def main():
    # `--merge`: only lay the overrides over the last fit (fitted.json), no refit (the fit takes minutes).
    if '--merge' in sys.argv:
        merge(json.load(open(FITTED)))
        return
    out = {'frameSize': FRAME, 'classes': {}, 'pieces': {}, 'frames': {}}
    report = []
    for pid, spec in PIECES.items():
        mask = piece(pid)
        px, _ = piece_pivot(pid, mask, 0.5)
        out['pieces'][pid] = {'x': round(px / mask.shape[1], 3), 'y': spec['y']}
    for cls in CLASSES:
        idle_scales = []
        fits = {}
        for t in (1, 2, 3):
            for pose in POSES:
                fid = f'char_{cls}_t{t}_{pose}'
                orig, bare = frame(fid), frame(f'char_{cls}_t{t}_bare_{pose}')
                target = diff_mask(orig, bare)
                pid = f"gear_{cls}_{DRAWN.get(cls, WEAPON[cls]) if pose == 'attack' else WEAPON[cls]}"
                prior = prior_angle(fid)
                r = solve(target, piece(pid), -90 if prior is None else prior, SCALES, 180 if prior is None else PRIOR_SPREAD)
                fits[fid] = (r, bare, target, pid)
                if pose == 'idle':
                    idle_scales.append(r['scale'])
        scale = float(np.median(idle_scales))
        out['classes'][cls] = {'scale': scale, 'hand': HAND[cls]}
        for fid, (r0, bare, target, pid) in fits.items():
            r = solve(target, piece(pid), r0['angle'], [scale], 20)
            along = staff_along(r, piece(pid), bare, target) if PIECES[pid]['y'] is None else PIECES[pid]['y']
            weapon, m = describe(r, pid, along, bare, target)
            weapon['along'] = along
            entry = {'weapon': weapon}
            rest = target & ~m
            if cls == 'warrior':
                sid = 'gear_warrior_shield_plain'
                rs = fit(rest, piece(sid), [-90], [scale])
                entry['shield'], _ = describe({'angle': -90, 'scale': scale, 'cx': rs[3], 'cy': rs[4]}, sid, 0.5, bare, rest)
            if cls == 'archer' and fid.endswith('_attack'):
                aid = 'gear_archer_arrow'
                ra = fit(rest, piece(aid), list(range(-110, -69, 2)), [scale])
                entry['arrow'], _ = describe({'angle': ra[1], 'scale': scale, 'cx': ra[3], 'cy': ra[4]}, aid, 0.5, bare, rest)
            report.append(f'{fid}: {entry} fit {r["score"]:.0f}/{int(piece(pid).sum() * scale * scale)} free-scale {r0["scale"]}')
            out['frames'][fid] = entry
    with open(FITTED, 'w') as f:
        json.dump(out, f, indent=1)
        f.write('\n')
    print('\n'.join(report))
    merge(out)


if __name__ == '__main__':
    sys.exit(main())
