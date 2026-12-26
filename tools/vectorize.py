#!/usr/bin/env python3
"""Vectorise les dessins au trait de tools/art/<posture>.jpg en SVG transparents (2 images par posture).
Une posture sans dessin garde ses SVG existants. Le trait prend la couleur --fig-line du thème."""
import json, os, sys
import numpy as np, cv2
HERE = os.path.dirname(os.path.abspath(__file__))
ART, OUT = os.path.join(HERE, 'art'), os.path.join(HERE, '..', 'exercises', 'svg')
W, H, Q, UP = 320, 244, 4, 3   # viewBox, précision, agrandissement avant seuillage

# Postures tenues : une seule image fixe (pas de faux mouvement). Les autres ont deux poses bien distinctes.
STATIC = {'agya', 'archer', 'baby', 'bearHead', 'bearThroat', 'cowFire', 'crow', 'ego', 'forehead', 'gyan', 'halo', 'jupiter', 'mudra', 'nadi', 'namaste',
          'peace', 'pump', 'rock', 'satKriya', 'savasana', 'shakti', 'stretch', 'vArms', 'venus'}
ONE_DRAWING = {'agya', 'archer', 'baby', 'forehead', 'gyan', 'mudra', 'nadi', 'namaste', 'rock', 'savasana', 'sideBend', 'stretch'}  # fichier à un seul dessin
WARP = {'sideBend': 'mirror'}   # même posture de l’autre côté
# Image 1 = expiration, image 2 = inspiration (le lecteur montre la 2e quand le souffle monte).
REVERSE = {'catcow', 'clap', 'flexEasy', 'flexHeels', 'flexShins', 'legsFlex', 'lifeBoth', 'lifeNerve'}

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
    return [g, g[:, ::-1].copy()]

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
        ps = [g] if key in ONE_DRAWING else panels(g)
        if key in STATIC:
            frames = align(ps[:1])
        elif key in WARP:
            frames = warp(align(ps[:1])[0], WARP[key])
        else:
            assert len(ps) == 2, f'{key} : deux poses attendues'
            frames = align(ps)
            if key in REVERSE: frames = frames[::-1]
        ch, cw = frames[0].shape
        s = min((W - 8) / cw, (H - 4) / ch, .56)
        ox, oy = (W - cw * s) / 2, H - 2 - ch * s
        for i, f in enumerate(frames, 1):
            open(os.path.join(OUT, f'{key}-{i}.svg'), 'w').write(svg(f, s, ox, oy))
        for i in range(len(frames) + 1, 4):
            extra = os.path.join(OUT, f'{key}-{i}.svg')
            if os.path.exists(extra): os.remove(extra)
        done.append((key, len(frames)))
    poses = json.loads(open(os.path.join(HERE, '..', 'js', 'data', 'poses.js')).read().split('= ', 1)[1].rstrip().rstrip(';'))
    for k, n in done: poses[k] = n
    open(os.path.join(HERE, '..', 'js', 'data', 'poses.js'), 'w').write('// Généré par tools/vectorize.py : nombre d’images par posture.\nexport const POSES = ' + json.dumps(poses) + ';\n')
    print(len(done), 'postures vectorisées ; manquantes :', ', '.join(k for k in poses if k not in dict(done)))

if __name__ == '__main__':
    main()
