#!/usr/bin/env python3
"""Dessine les postures (SVG transparents, 2 images par posture) dans exercises/svg/. Un seul style pour toutes."""
import json, math, os
OUT = os.path.join(os.path.dirname(__file__), '..', 'exercises', 'svg')
SKIN, TOP, PANT, HAIR, GAP = 'var(--fig-skin,#c4906f)', 'var(--fig-top,#a9583a)', 'var(--fig-pant,#4a3a34)', 'var(--fig-hair,#33251f)', 'var(--plate,#efe6d8)'

def P(p): return f'{p[0]:.1f} {p[1]:.1f}'

def capsule(a, b, wa, wb, color):
    """Membre fuselé aux bouts ronds."""
    dx, dy = b[0]-a[0], b[1]-a[1]; L = math.hypot(dx, dy) or 0.01
    ux, uy = dx/L, dy/L; nx, ny = -uy, ux
    ra, rb = wa/2, wb/2
    p1 = (a[0]+nx*ra, a[1]+ny*ra); p2 = (b[0]+nx*rb, b[1]+ny*rb)
    p3 = (b[0]-nx*rb, b[1]-ny*rb); p4 = (a[0]-nx*ra, a[1]-ny*ra)
    d = f'M{P(p1)}L{P(p2)}A{rb:.1f} {rb:.1f} 0 0 0 {P(p3)}L{P(p4)}A{ra:.1f} {ra:.1f} 0 0 0 {P(p1)}Z'
    return f'<path d="{d}" fill="{color}" stroke="{GAP}" stroke-width="2.6" paint-order="stroke"/>'

def arm(s, e, h, far=False):
    return (capsule(s, e, 17, 13, SKIN) + capsule(e, h, 13, 8.5, SKIN) +
            f'<circle cx="{h[0]:.1f}" cy="{h[1]:.1f}" r="6.4" fill="{SKIN}" stroke="{GAP}" stroke-width="2"/>' +
            capsule(s, (s[0]+(e[0]-s[0])*.45, s[1]+(e[1]-s[1])*.45), 19, 17, TOP))

def leg(h, k, f):
    return (capsule(k, f, 19, 10, SKIN) + capsule(h, k, 29, 19, PANT) +
            capsule(f, (f[0]+(6 if f[0] >= k[0] else -6), f[1]+1), 11, 9, SKIN))

def head(c, neck, view, tilt=0, mouth=False, facing=1):
    x, y = c; r = 19
    s = capsule(neck, (x, y+8), 14, 13, SKIN)
    g = f'<g transform="rotate({tilt:.0f} {x:.1f} {y:.1f})">'
    if view == 'f':
        g += f'<path d="M{x-23:.1f} {y+17:.1f}C{x-30:.1f} {y-34:.1f} {x+30:.1f} {y-34:.1f} {x+23:.1f} {y+17:.1f}Q{x:.1f} {y+6:.1f} {x-23:.1f} {y+17:.1f}Z" fill="{HAIR}" stroke="{GAP}" stroke-width="2"/>'
        g += f'<ellipse cx="{x:.1f}" cy="{y+2:.1f}" rx="15.5" ry="18" fill="{SKIN}"/>'
        g += f'<path d="M{x-17:.1f} {y-3:.1f}Q{x-6:.1f} {y-22:.1f} {x+17:.1f} {y-5:.1f}Q{x+8:.1f} {y-22:.1f} {x-4:.1f} {y-20:.1f}Q{x-16:.1f} {y-17:.1f} {x-17:.1f} {y-3:.1f}Z" fill="{HAIR}"/>'
        g += f'<path d="M{x-9:.1f} {y+2:.1f}q4 2.6 8 0M{x+1:.1f} {y+2:.1f}q4 2.6 8 0" fill="none" stroke="{HAIR}" stroke-width="1.6" stroke-linecap="round"/>'
        if mouth:
            g += f'<ellipse cx="{x:.1f}" cy="{y+11:.1f}" rx="5" ry="4" fill="{HAIR}"/><path d="M{x-3.5:.1f} {y+13:.1f}q3.5 11 7 0Z" fill="{TOP}"/>'
    else:
        f = facing
        g += f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r-1}" fill="{SKIN}" stroke="{GAP}" stroke-width="2"/>'
        g += f'<path d="M{x+f*12:.1f} {y-14:.1f}C{x-f*8:.1f} {y-30:.1f} {x-f*28:.1f} {y-8:.1f} {x-f*20:.1f} {y+17:.1f}Q{x-f*8:.1f} {y+14:.1f} {x-f*5:.1f} {y+1:.1f}Q{x-f*1:.1f} {y-11:.1f} {x+f*12:.1f} {y-14:.1f}Z" fill="{HAIR}"/>'
        g += f'<path d="M{x+f*7:.1f} {y-1:.1f}q{f*3} 2.4 {f*7} 0" fill="none" stroke="{HAIR}" stroke-width="1.6" stroke-linecap="round"/>'
    return s + g + '</g>'

def torso_front(neck, ls, rs, lh, rh):
    mid = ((lh[0]+rh[0])/2, (lh[1]+rh[1])/2)
    d = (f'M{P((ls[0]-6, ls[1]+2))}Q{P((neck[0], neck[1]-9))} {P((rs[0]+6, rs[1]+2))}'
         f'Q{P((rs[0]-4, (rs[1]+rh[1])/2))} {P((rh[0]+5, rh[1]))}Q{P((mid[0], mid[1]+12))} {P((lh[0]-5, lh[1]))}'
         f'Q{P((ls[0]+4, (ls[1]+lh[1])/2))} {P((ls[0]-6, ls[1]+2))}Z')
    return f'<path d="{d}" fill="{TOP}" stroke="{GAP}" stroke-width="2.6" paint-order="stroke"/>'

def torso_side(hip, ctrl, neck):
    d = f'M{P(hip)}Q{P(ctrl)} {P(neck)}'
    return (f'<path d="{d}" fill="none" stroke="{GAP}" stroke-width="37" stroke-linecap="round"/>'
            f'<path d="{d}" fill="none" stroke="{TOP}" stroke-width="32" stroke-linecap="round"/>'
            f'<circle cx="{hip[0]:.1f}" cy="{hip[1]:.1f}" r="17" fill="{PANT}"/>')

def mat(cx=160, rx=130, y=236):
    return f'<ellipse cx="{cx}" cy="{y}" rx="{rx}" ry="8" fill="var(--fig-mat,#d9c9ad)" opacity=".75"/>'

def arrow(d):
    return f'<path d="{d}" fill="none" stroke="var(--fig-accent,#c46a2b)" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'

# ---------- vue de face, assis en tailleur ----------
def front(lArm, rArm, *, dx=0, neck=(160,112), headc=(160,84), tilt=0, mouth=False, sh=((134,128),(186,128)), legs='easy', extra='', overhead=False, lift=0, ny=0):
    n = (neck[0]+dx, neck[1]+ny); h = (headc[0]+dx, headc[1]+ny)
    ls, rs = [(p[0]+dx, p[1]-lift+ny) for p in sh]
    lh, rh = (143, 200), (177, 200)
    if legs == 'easy':
        L = leg(lh, (96, 214), (180, 224)) + leg(rh, (224, 214), (140, 226))
    elif legs == 'kneel':
        L = leg(lh, (132, 222), (128, 230)) + leg(rh, (188, 222), (192, 230))
    else:  # debout accroupi
        L = leg((143,178), (92, 180), (112, 228)) + leg((177,178), (228, 180), (208, 228)); lh, rh = (143,178), (177,178)
    T = torso_front(n, ls, rs, lh, rh)
    A = arm(ls, *lArm) + arm(rs, *rArm)
    H = head(h, n, 'f', tilt, mouth)
    body = (L + T + A + H) if not overhead else (L + T + H + A)
    return mat() + body + extra

knees = (((112,166),(100,208)), ((208,166),(220,208)))
def hands(lh_, rh_, le, re, **kw): return front((le, lh_), (re, rh_), **kw)
NAMASTE = lambda **kw: front(((118,168),(155,150)), ((202,168),(165,150)), **kw)
GYAN = lambda **kw: front(*knees, **kw)

# ---------- vue de côté (regarde à droite) ----------
def side(hip, ctrl, neck, headc, legsvg, armsvg, tilt=0, extra='', mx=160):
    return mat(mx) + legsvg + torso_side(hip, ctrl, neck) + head(headc, neck, 's', tilt) + armsvg + extra

def S(p, q): return (p[0]+(q[0]-p[0])*.08, p[1]+(q[1]-p[1])*.08+6)

POSES = {}
def pose(name, *frames): POSES[name] = frames

pose('namaste', NAMASTE(), NAMASTE(lift=3, ny=-3))
pose('gyan', GYAN(), GYAN(lift=4, ny=-3))
pose('peace', front(((104,160),(112,124)), ((216,160),(208,124))), front(((104,162),(112,128)), ((216,162),(208,128)), lift=4, ny=-3))
for k in ():
    pass
# flexions : côté, tailleur
def flex(fwd, heels=False, shins=False):
    hip = (122, 196 if heels else 204)
    ctrl = (168, 158) if fwd else (104, 158)
    neck = (140, 112) if fwd else (134, 122)
    hc = (146, 82) if fwd else (156, 96)
    if heels:
        L = leg(hip, (206, 226), (124, 228))
    else:
        L = leg((hip[0]+6, hip[1]), (200, 206), (134, 224)) + leg(hip, (190, 222), (232, 226) if False else (150, 230))
    hand = (206, 214) if heels and False else ((188, 214) if heels else ((214, 222) if shins else (196, 200)))
    sh = (neck[0]+2, neck[1]+16)
    elbow = (sh[0]+(14 if fwd else 30), sh[1]+46)
    ar = arm(sh, elbow, hand)
    tip = arrow('M196 118h26m-9 -8l9 8l-9 8') if fwd else arrow('M98 118h-26m9 -8l-9 8l9 8')
    return side(hip, ctrl, neck, hc, L, ar, -6 if fwd else 16, tip)
pose('flexEasy', flex(True), flex(False))
pose('flexHeels', flex(True, heels=True), flex(False, heels=True))
pose('flexShins', flex(True, shins=True), flex(False, shins=True))

def twist(d):
    le, re = (92+d*22, 130-d*4), (228+d*22, 130+d*4)
    return front((le, (130+d*12, 124)), (re, (190+d*12, 124)), headc=(160+d*9, 84), tilt=d*6,
                 extra=arrow(f'M{160-d*34} 40q{d*34} -16 {d*68} 0m{-d*12} -9l{d*12} 9l{-d*13} 6'))
pose('twist', twist(-1), twist(1))

def bear(lu):  # coudes en balançoire
    a, b = (-22, 22) if lu else (22, -22)
    return front(((100, 144+a), (153, 150)), ((220, 144+b), (167, 150)))
pose('bearHeart', bear(True), bear(False))
pose('bearThroat', front(((98,124),(152,118)), ((222,124),(168,118))), front(((90,124),(146,118)), ((230,124),(174,118))))
def overhead_(hl, hr, el=(108,78), er=(212,78), **kw): return front((el, hl), (er, hr), overhead=True, **kw)
pose('bearHead', overhead_((152,46),(168,46)), overhead_((146,44),(174,44), el=(98,76), er=(222,76)))

def shrug(up):
    return front(((112,166-(8 if up else 0)),(100,208)), ((208,166-(8 if up else 0)),(220,208)), lift=12 if up else 0,
                 extra=arrow('M112 112v-20m-7 8l7 -8l7 8M208 112v-20m-7 8l7 -8l7 8') if up else arrow('M108 92v20m-7 -8l7 8l7 -8M212 92v20m-7 -8l7 8l7 -8'))
pose('shrugs', shrug(True), shrug(False))
pose('neck', GYAN(headc=(146,90), tilt=-28), GYAN(headc=(160,94), tilt=0, ny=2), GYAN(headc=(174,90), tilt=28))
def sufi(d):
    return front(((112+d*8,166),(100,208)), ((208+d*8,166),(220,208)), dx=d*18, extra=arrow(f'M{126} 34q34 -18 68 0m-12 -12l12 12l-15 5') if d >= 0 else arrow('M194 34q-34 -18 -68 0m12 -12l-12 12l15 5'))
pose('sufi', sufi(-1), sufi(0), sufi(1))

def cow(up, fire=False):
    hip, neck = (108, 168), (206, 164)
    ctrl = (156, 196) if up else (154, 116)
    hc = (234, 138) if up else (230, 192)
    L = leg(hip, (104, 228), (54, 228))
    ar = arm((198, 168), (200, 200), (200, 230))
    ex = arrow('M150 214q10 8 22 0') if fire else ''
    return side(hip, ctrl, neck, hc, L, ar, -20 if up else 24, ex)
pose('catcow', cow(True), cow(False))
def belly(x):
    return arrow(f'M{x} 196q7 8 0 16M{x+14} 192q10 12 0 24')
pose('cowFire', cow(True) , cow(True) + belly(150))

pose('satKriya', overhead_((156,20),(164,20), el=(134,70), er=(186,70), legs='kneel', headc=(160,86)),
     overhead_((156,26),(164,26), el=(130,74), er=(190,74), legs='kneel', headc=(160,86), extra=arrow('M142 180q18 -12 36 0m-24 8q6 -4 12 0')))
pose('venus', overhead_((154,40),(166,40)), overhead_((148,38),(172,38), el=(100,70), er=(220,70)))
pose('halo', overhead_((152,44),(168,44), el=(96,84), er=(224,84)), overhead_((152,48),(168,48), el=(98,90), er=(222,90), ny=2))
pose('shakti', overhead_((150,34),(170,34), el=(110,68), er=(210,68)), overhead_((142,34),(178,34), el=(100,72), er=(220,72)))
pose('jupiter', overhead_((156,36),(164,36), el=(112,74), er=(208,74), extra=arrow('M160 26v-16')), overhead_((150,34),(170,34), el=(102,70), er=(218,70), extra=arrow('M154 24v-16M166 24v-16')))
pose('vArms', front(((100,84),(72,42)), ((220,84),(248,42))), front(((98,80),(68,36)), ((222,80),(252,36)), lift=3, ny=-2))
pose('forehead', overhead_((150,78),(170,78), el=(104,140), er=(216,140)), overhead_((150,76),(170,76), el=(108,142), er=(212,142), ny=-2))
pose('claws', front(((106,166),(112,112)), ((214,166),(196,148))), front(((106,166),(124,148)), ((214,166),(208,112))))
pose('clap', front(((112,170),(155,142)), ((208,170),(165,142)), mouth=True), front(((98,156),(76,130)), ((222,156),(244,130))))
pose('agya', overhead_((152,76),(220,226), el=(104,126), er=(218,178)), overhead_((154,74),(220,226), el=(106,124), er=(218,178), ny=-2))
pose('nadi', front(((112,166),(100,208)), ((200,146),(168,102)), overhead=True), front(((112,166),(100,208)), ((198,142),(154,102)), overhead=True))
pose('mudra', front(((110,168),(92,196)), ((210,168),(228,196))), front(((110,166),(92,193)), ((210,166),(228,193)), lift=5, ny=-4))
pose('ego', front(((100,100),(66,56)), ((220,100),(254,56)), extra=arrow('M66 46v-14M254 46v-14')), front(((100,104),(68,62)), ((220,104),(252,62)), extra=arrow('M68 52v-14M252 52v-14'), ny=2))
pose('lion', front(((122,170),(130,214)), ((198,170),(190,214)), legs='kneel'), front(((118,168),(130,214)), ((202,168),(190,214)), legs='kneel', mouth=True))
def bend(d):
    if d == 0: return front(((112,166),(100,208)), ((200,76),(188,26)), overhead=True)
    return front(((104,176),(84,224)), ((186,60),(128,38)), dx=-8, neck=(154,114), headc=(146,90), tilt=-20, overhead=True)
pose('sideBend', bend(0), bend(1))
pose('crow', front(((126,150),(155,130)), ((194,150),(165,130)), legs='squat', ny=-18, sh=((134,130),(186,130))), front(((126,154),(155,134)), ((194,154),(165,134)), legs='squat', ny=-14))

def lie_back(legs_up=False, arms='floor', pump=False):
    hip, neck = (170, 214), ((96, 208) if pump else (90, 214))
    hc = (66, 196) if pump else (60, 212)
    ctrl = (130, 222)
    if legs_up: L = leg(hip, (220, 190), (262, 166))
    elif pump: L = leg(hip, (216, 172), (246, 226))
    else: L = leg(hip, (226, 220), (284, 226))
    ar = arm((102, 214), (130, 228), (160, 230)) if arms == 'floor' else arm((100, 206), (78, 176), (60, 196))
    return mat() + L + torso_side(hip, ctrl, neck) + head(hc, neck, 's', -80 if not pump else -50) + ar
pose('savasana', lie_back(), lie_back().replace('M', 'M', 1))
pose('stretch', lie_back(legs_up=True), mat() + leg((170,214),(222,196),(266,178)) + torso_side((170,214),(130,224),(92,200)) + head((66,188),(92,200),'s',-60) + arm((102,202),(134,206),(168,204)))
pose('pump', lie_back(arms='head', pump=True), lie_back(arms='head', pump=True) + belly(132))

def baby(d):
    hip, neck = (112, 190), (206, 214 + d)
    return side(hip, (160, 168 - d*3), neck, (232, 220), leg(hip, (170, 228), (96, 228)), arm((200, 212), (228, 232), (262, 232)), 52)
pose('baby', baby(0), baby(2))
def frog(up):
    if up:
        hip, neck = (112, 120), (196, 160)
        return side(hip, (168, 114), neck, (216, 188), leg(hip, (126, 176), (112, 228)), arm((190, 162), (208, 196), (212, 230)), 50)
    hip, neck = (126, 194), (168, 122)
    return side(hip, (132, 150), neck, (184, 96), leg(hip, (196, 178), (146, 228)), arm((170, 136), (190, 184), (204, 230)), -6)
pose('frog', frog(False), frog(True))
def rock(dy):
    hip = (132, 196); neck = (136, 114-dy)
    return side(hip, (130, 156), neck, (144, 86-dy), leg(hip, (210, 226), (126, 230)), arm((138, 128-dy), (154, 176), (188, 208)))
pose('rock', rock(0), rock(3))
def lifenerve(fold, both=False):
    hip = (104, 212)
    if fold: ctrl, neck, hc, hand = (140, 148), (184, 174), (212, 184), (238, 212)
    else:    ctrl, neck, hc, hand = (112, 168), (130, 126), (140, 98), (190, 214)
    L = leg(hip, (178, 222), (256, 226)) if both else leg(hip, (160, 196), (122, 228)) + leg(hip, (178, 222), (256, 226))
    sh = (neck[0]-2, neck[1]+10)
    return side(hip, ctrl, neck, hc, L, arm(sh, ((sh[0]+hand[0])/2-4, (sh[1]+hand[1])/2+14), hand), 40 if fold else 0)
pose('lifeNerve', lifenerve(False), lifenerve(True))
pose('lifeBoth', lifenerve(False, True), lifenerve(True, True))
def legsflex(fwd):
    hip = (100, 214); neck = (132, 130) if fwd else (110, 134); ctrl = (140, 176) if fwd else (72, 170); hc = (140, 100) if fwd else (134, 112)
    return side(hip, ctrl, neck, hc, leg(hip, (176, 222), (256, 226)), arm((neck[0], neck[1]+14), ((neck[0]+200)/2, 190), (206, 214)), -6 if fwd else 22)
pose('legsFlex', legsflex(True), legsflex(False))
def cobra(up):
    hip = (150, 222)
    if up: ctrl, neck, hc = (200, 222), (222, 156), (232, 126)
    else:  ctrl, neck, hc = (196, 228), (232, 196), (254, 178)
    L = leg(hip, (96, 228), (38, 228))
    return side(hip, ctrl, neck, hc, L, arm((neck[0]-4, neck[1]+10), (206, 214) if up else (200, 196), (232, 230)), -8)
pose('cobra', cobra(False), cobra(True))
def bow(up):
    hip = (150, 218)
    neck = (216, 164) if up else (228, 192); hc = (230, 136) if up else (252, 176)
    k, f = ((92, 190), (112, 130)) if up else ((90, 216), (92, 162))
    return side(hip, (200, 226), neck, hc, leg(hip, k, f), arm((neck[0]-4, neck[1]+10), (170, neck[1]-6), (f[0]+6, f[1]+4)), -10)
pose('bow', bow(False), bow(True))
def camel(up):
    hip = (164, 160) if up else (150, 164)
    ctrl, neck, hc = ((168, 92), (112, 96), (86, 92)) if up else ((150, 120), (148, 86), (152, 56))
    hand = (110, 208) if up else (132, 164)
    return side(hip, ctrl, neck, hc, leg(hip, (166, 228), (100, 228)), arm((neck[0]+6, neck[1]+10), ((neck[0]+hand[0])/2-14, (neck[1]+hand[1])/2+6), hand), -40 if up else 0)
pose('camel', camel(False), camel(True))
def archer(d):
    return (mat() + leg((148,160),(104,192+d),(96,230)) + leg((174,160),(222,196),(266,230)) +
            torso_front((160,86),(136,100),(184,100),(148,160),(174,160)) + head((160,58),(160,86),'f') +
            arm((136,100),(98,100-d),(56,100-d)) + arm((184,100),(218,96+d),(168,94+d)))
pose('archer', archer(0), archer(6))

os.makedirs(OUT, exist_ok=True)
for name, frames in POSES.items():
    for i, body in enumerate(frames, 1):
        with open(os.path.join(OUT, f'{name}-{i}.svg'), 'w') as fh:
            fh.write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 244">{body}</svg>\n')
with open(os.path.join(os.path.dirname(__file__), '..', 'js', 'data', 'poses.js'), 'w') as fh:
    fh.write('// Généré par tools/figures.py : nombre d’images par posture.\nexport const POSES = ' + json.dumps({k: len(v) for k, v in POSES.items()}) + ';\n')
print(len(POSES), 'postures,', sum(map(len, POSES.values())), 'SVG')
