#!/usr/bin/env python3
"""Vectorise les dessins au trait de tools/art/<posture>.jpg en SVG transparents (2 images par posture).
Une posture sans dessin garde ses SVG existants. Le trait prend la couleur --fig-line du thème."""
import json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
ART, OUT = os.path.join(HERE, 'art'), os.path.join(HERE, '..', 'exercises', 'svg')
W, H, Q, UP = 320, 244, 4, 3   # viewBox, précision, agrandissement avant seuillage

# Ajustements par posture : « left » garde le dessin de gauche ; « warp » crée la 2e image par déformation douce.
LEFT_ONLY = {'halo', 'ego'}
SINGLE = {'bearHeart', 'agya', 'archer', 'claws', 'sideBend', 'forehead', 'nadi', 'savasana', 'rock', 'baby', 'namaste', 'gyan', 'mudra'}   # un seul dessin dans le fichier
WARP = {'sufi': 'lean', 'shrugs': 'shrug', 'bearHeart': 'seesaw', 'claws': 'swap', 'sideBend': 'mirror'}

def ink_bbox(g):
    ys, xs = np.where(g < 190)
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1

def panels(g):
    cols = (g < 190).sum(axis=0) > 0
    w = g.shape[1]
    gaps, start = [], None
    for x in range(int(w * .3), int(w * .7)):
        if not cols[x]:
            start = x if start is None else start
        elif start is not None:
            gaps.append((x - start, start, x)); start = None
    if start is not None: gaps.append((int(w * .7) - start, start, int(w * .7)))
    xs = np.where(cols)[0]
    if not gaps or max(gaps)[0] < 2 or xs.max() - xs.min() < w * .5:
        return [g]
    _, a, b = max(gaps); m = (a + b) // 2
    return [g[:, :m], g[:, m:]]

def crop(g):
    x0, y0, x1, y1 = ink_bbox(g)
    return g[y0:y1, x0:x1]

def anchor(g):
    band = g[int(g.shape[0] * .85):] < 190
    xs = np.where(band)[1]
    return (xs.min() + xs.max()) / 2 if len(xs) else g.shape[1] / 2

def align(frames):
    frames = [crop(f) for f in frames]
    an = [anchor(f) for f in frames]
    left = max(an); right = max(f.shape[1] - a for f, a in zip(frames, an))
    h = max(f.shape[0] for f in frames)
    cw, ch = int(left + right) + 24, h + 24
    out = []
    for f, a in zip(frames, an):
        c = np.full((ch, cw), 255, np.uint8)
        x, y = int(round(left - a)) + 12, ch - 12 - f.shape[0]
        c[y:y + f.shape[0], x:x + f.shape[1]] = f
        out.append(c)
    return out

def warp(g, kind):
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    cx = w / 2
    if kind == 'lean':           # le buste penche autour du bassin
        t = np.clip((h * .72 - yy) / (h * .6), 0, 1) ** 1.3
        d = w * .045 * t
        return [cv2.remap(g, xx + s * d, yy, cv2.INTER_CUBIC, borderValue=255) for s in (1, -1)]
    if kind == 'mirror':         # même posture de l’autre côté
        return [g, g[:, ::-1].copy()]
    if kind == 'swap':           # les mains changent de hauteur, la tête reste
        m = g[:, ::-1].copy()
        a, b, c = int(w / 2 - w * .09), int(w / 2 + w * .09), int(h * .34)
        m[:c, a:b] = g[:c, a:b]
        return [g, m]
    if kind == 'seesaw':         # un coude monte, l’autre descend
        t = np.exp(-((yy - h * .50) / (h * .11)) ** 2)
        d = (xx - cx) * .16 * t
        return [cv2.remap(g, xx, yy + s * d.astype(np.float32), cv2.INTER_CUBIC, borderValue=255) for s in (1, -1)]
    dy = np.zeros_like(yy)       # épaules qui montent
    for sx in (-1, 1):
        dy += np.exp(-(((xx - (cx + sx * w * .19)) / (w * .13)) ** 2 + ((yy - h * .34) / (h * .11)) ** 2))
    return [g, cv2.remap(g, xx, yy + dy * h * .04, cv2.INTER_CUBIC, borderValue=255)]

def breathe(g):
    """2e image d’une posture tenue : le buste se soulève un peu."""
    h, w = g.shape
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    t = np.clip((h * .8 - yy) / (h * .5), 0, 1)
    return cv2.remap(g, xx, yy + t * h * .012, cv2.INTER_CUBIC, borderValue=255)

def smooth_path(c, s, ox, oy):
    p = [((x / UP * s + ox) * Q, (y / UP * s + oy) * Q) for x, y in c]
    n = len(p)
    r = lambda v: str(int(round(v)))
    d = [f'M{r(p[0][0])} {r(p[0][1])}']
    last = (int(round(p[0][0])), int(round(p[0][1])))
    for i in range(n):
        p0, p1, p2, p3 = p[i - 1], p[i], p[(i + 1) % n], p[(i + 2) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
        v = [int(round(a)) for pt in (c1, c2, p2) for a in (pt[0] - last[0], pt[1] - last[1])]
        d.append('c' + ' '.join(map(str, v)).replace(' -', '-'))
        last = (last[0] + v[4], last[1] + v[5])
    return ''.join(d) + 'z'

def svg(g, s, ox, oy):
    big = cv2.resize(g, None, fx=UP, fy=UP, interpolation=cv2.INTER_CUBIC)
    ink = (big < 185).astype(np.uint8) * 255
    ink = cv2.dilate(ink, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (5, 5)))
    contours, _ = cv2.findContours(ink, cv2.RETR_LIST, cv2.CHAIN_APPROX_NONE)
    parts = []
    for c in contours:
        if cv2.arcLength(c, True) < 24: continue
        a = cv2.approxPolyDP(c, 1.6, True)[:, 0]
        if len(a) >= 3: parts.append(smooth_path(a, s, ox, oy))
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W * Q} {H * Q}">'
            f'<path fill="var(--fig-line,#3a2a22)" fill-rule="evenodd" d="{"".join(parts)}"/></svg>\n')

def main():
    done = []
    for name in sorted(os.listdir(ART)):
        key, ext = os.path.splitext(name)
        if ext != '.jpg' or key.startswith('_'): continue
        g = cv2.imread(os.path.join(ART, name), cv2.IMREAD_GRAYSCALE)
        ps = [g] if key in SINGLE else panels(g)
        if key in LEFT_ONLY: ps = ps[:1]
        if key in WARP:
            frames = warp(align(ps[:1])[0], WARP[key])
        else:
            frames = align(ps[:2])
            if len(frames) == 1: frames.append(breathe(frames[0]))
        ch, cw = frames[0].shape
        s = min((W - 8) / cw, (H - 4) / ch, .56)
        ox, oy = (W - cw * s) / 2, H - 2 - ch * s
        for i, f in enumerate(frames, 1):
            open(os.path.join(OUT, f'{key}-{i}.svg'), 'w').write(svg(f, s, ox, oy))
        if os.path.exists(os.path.join(OUT, f'{key}-3.svg')): os.remove(os.path.join(OUT, f'{key}-3.svg'))
        done.append(key)
    poses = json.loads(open(os.path.join(HERE, '..', 'js', 'data', 'poses.js')).read().split('= ', 1)[1].rstrip().rstrip(';'))
    for k in done: poses[k] = 2
    open(os.path.join(HERE, '..', 'js', 'data', 'poses.js'), 'w').write('// Généré par tools/vectorize.py : nombre d’images par posture.\nexport const POSES = ' + json.dumps(poses) + ';\n')
    print(len(done), 'postures vectorisées ; manquantes :', ', '.join(k for k in poses if k not in done))

if __name__ == '__main__':
    main()
