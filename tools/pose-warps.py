#!/usr/bin/env python3
"""Retouches géométriques des sources : étirement (tête et épaules relevées) et haussement d'épaules."""
import sys, numpy as np, cv2

def stretch(src, out):
    g = cv2.imread(src, 0); H, W = g.shape
    ink = g < 190
    # ligne de sol : rangées presque entièrement encrées ; on l'efface puis on la retrace.
    rows = np.where(ink.sum(axis=1) > W * .55)[0]
    floor = int(rows.min()); g[rows.min() - 1:rows.max() + 2] = 255
    ys, xs = np.where(g < 190); x0, x1 = xs.min(), xs.max()
    px, py = x0 + .42 * (x1 - x0), floor            # pivot : hanches au sol
    big = cv2.copyMakeBorder(g, 200, 0, 40, 40, cv2.BORDER_CONSTANT, value=255)
    px += 40; py += 200
    yy, xx = np.mgrid[0:big.shape[0], 0:big.shape[1]].astype(np.float32)
    w = np.clip((px - xx) / (.17 * (x1 - x0)), 0, 1); w = w * w * (3 - 2 * w)
    t = -np.radians(17) * w                         # inverse : la tête monte
    dx, dy = xx - px, yy - py
    mx = (px + dx * np.cos(t) - dy * np.sin(t)).astype(np.float32)
    my = (py + dx * np.sin(t) + dy * np.cos(t)).astype(np.float32)
    r = cv2.remap(big, mx, my, cv2.INTER_CUBIC, borderValue=255)
    # menton vers la poitrine : la tête regarde vers les orteils.
    H2, W2 = r.shape; yy, xx = np.mgrid[0:H2, 0:W2].astype(np.float32)
    nx, ny = .258 * W2, .620 * H2
    w = np.clip((nx - xx) / (.035 * W2) + .5, 0, 1); w = w * w * (3 - 2 * w)
    t = np.radians(19) * w; dx, dy = xx - nx, yy - ny
    r = cv2.remap(r, (nx + dx * np.cos(t) + dy * np.sin(t)).astype(np.float32), (ny - dx * np.sin(t) + dy * np.cos(t)).astype(np.float32), cv2.INTER_CUBIC, borderValue=255)
    # jambes un peu abaissées : talons à environ 15 cm du sol.
    w = np.clip((xx - .53 * W2) / (.12 * W2), 0, 1); w = w * w * (3 - 2 * w)
    t = np.radians(8.5) * w; dx, dy = xx - .53 * W2, yy - .73 * H2
    r = cv2.remap(r, (.53 * W2 + dx * np.cos(t) + dy * np.sin(t)).astype(np.float32), (.73 * H2 - dx * np.sin(t) + dy * np.cos(t)).astype(np.float32), cv2.INTER_CUBIC, borderValue=255)
    yf = int(py) + 2
    cv2.line(r, (int(x0) + 40, yf), (int(x1) + 40, yf), 0, 3, cv2.LINE_AA)
    cv2.imwrite(out, r)

def shrug(src, out_low, out_high):
    g = cv2.imread(src, 0)
    ys, xs = np.where(g < 190); g = cv2.copyMakeBorder(g[ys.min():ys.max(), xs.min():xs.max()], 60, 20, 30, 30, cv2.BORDER_CONSTANT, value=255)
    H, W = g.shape; h = ys.max() - ys.min(); cx = W / 2
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sy = 60 + .29 * h                               # hauteur des épaules
    d = .085 * h
    side = np.clip((np.abs(xx - cx) - .035 * h) / (.07 * h), 0, 1)   # visage et cou fixes au centre
    top = np.clip((yy - (sy - .17 * h)) / (.09 * h), 0, 1)
    low = np.clip(((sy + .36 * h) - yy) / (.34 * h), 0, 1)           # mains sur les genoux fixes
    w = side * side * (3 - 2 * side) * top * low
    r = cv2.remap(g, xx, (yy + d * w).astype(np.float32), cv2.INTER_CUBIC, borderValue=255)
    cv2.imwrite(out_low, g); cv2.imwrite(out_high, r)

if __name__ == '__main__':
    stretch(sys.argv[1], sys.argv[2]); shrug(sys.argv[3], *sys.argv[4:6])
