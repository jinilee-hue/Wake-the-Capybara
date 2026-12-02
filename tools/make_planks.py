"""Draft A — irregular wooden planks like the title logo's board (wobbly edges, chipped corners, grain, knots, dark outline,
thick bottom edge). Writes assets/img/a/plank_<name>.svg at the exact box size each board uses.
python3 tools/make_planks.py"""
import math, random

def plank(W, H, seed, knots, out, T=9):
    rnd = random.Random(seed)
    pad = 6                                                   # room for the outline + wobble
    x0, y0, x1, y1 = pad, pad, W - pad, H - pad - T
    r = min(26, H * .16)
    # perimeter points (clockwise), jittered; corners with uneven radius; two chips
    pts = []
    def side(ax, ay, bx, by, step, jit, chip=None):
        n = max(2, int(math.hypot(bx - ax, by - ay) / step))
        nx, ny = (by - ay), -(bx - ax); L = math.hypot(nx, ny); nx, ny = nx / L, ny / L      # outward normal
        for i in range(n):
            t = i / n; px, py = ax + (bx - ax) * t, ay + (by - ay) * t
            d = rnd.uniform(-jit, jit)
            if chip and abs(t - chip[0]) < chip[1]: d -= chip[2] * (1 - abs(t - chip[0]) / chip[1])   # bite into the edge
            pts.append((px + nx * d, py + ny * d))
    def corner(cx, cy, a0, rr):
        for k in range(4):
            a = math.radians(a0 + k * 22.5); q = rr * rnd.uniform(.85, 1.15)
            pts.append((cx + q * math.cos(a), cy + q * math.sin(a)))
    rs = [r * rnd.uniform(.7, 1.25) for _ in range(4)]
    corner(x0 + rs[0], y0 + rs[0], 180, rs[0]); side(x0 + rs[0], y0, x1 - rs[1], y0, 26, 1.8, (rnd.uniform(.25, .7), .06, 5))
    corner(x1 - rs[1], y0 + rs[1], 270, rs[1]); side(x1, y0 + rs[1], x1, y1 - rs[2], 22, 1.6)
    corner(x1 - rs[2], y1 - rs[2], 0, rs[2]); side(x1 - rs[2], y1, x0 + rs[3], y1, 26, 1.8, (rnd.uniform(.3, .75), .05, 4))
    corner(x0 + rs[3], y1 - rs[3], 90, rs[3]); side(x0, y1 - rs[3], x0, y0 + rs[0], 22, 1.6)
    # smooth closed Catmull-Rom → cubic
    def path(P, dy=0):
        n = len(P); s = f'M{P[0][0]:.1f} {P[0][1] + dy:.1f}'
        for i in range(n):
            p0, p1, p2, p3 = P[i - 1], P[i], P[(i + 1) % n], P[(i + 2) % n]
            c1 = (p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6); c2 = (p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6)
            s += f'C{c1[0]:.1f} {c1[1] + dy:.1f} {c2[0]:.1f} {c2[1] + dy:.1f} {p2[0]:.1f} {p2[1] + dy:.1f}'
        return s + 'Z'
    body = path(pts); under = path(pts, T)
    # grain: long wavy lines, a few short ones
    g = []
    lines = max(3, int((y1 - y0) / 30))
    for i in range(lines):
        yy = y0 + (i + .7) * (y1 - y0) / (lines + .4) + rnd.uniform(-5, 5)
        xa = x0 + rnd.uniform(14, 40); xb = x1 - rnd.uniform(14, 40)
        segs = 6; s = f'M{xa:.1f} {yy:.1f}'
        for k in range(1, segs + 1):
            xx = xa + (xb - xa) * k / segs; s += f'Q{xx - (xb - xa) / segs / 2:.1f} {yy + rnd.uniform(-4, 4):.1f} {xx:.1f} {yy + rnd.uniform(-2, 2):.1f}'
        g.append(f'<path d="{s}" stroke-width="{rnd.uniform(1.6, 2.6):.1f}" opacity="{rnd.uniform(.35, .55):.2f}"/>')
    for _ in range(lines):
        yy = rnd.uniform(y0 + 16, y1 - 12); xa = rnd.uniform(x0 + 20, x1 - 120); ln = rnd.uniform(40, 110)
        g.append(f'<path d="M{xa:.1f} {yy:.1f}q{ln / 2:.1f} {rnd.uniform(-3, 3):.1f} {ln:.1f} {rnd.uniform(-2, 2):.1f}" stroke-width="1.4" opacity=".35"/>')
    kn = []
    for (fx, fy, kr) in knots:
        kx, ky = x0 + (x1 - x0) * fx, y0 + (y1 - y0) * fy
        kn.append(f'<ellipse cx="{kx:.1f}" cy="{ky:.1f}" rx="{kr * 1.7:.1f}" ry="{kr:.1f}" fill="#5A3018" opacity=".55"/>'
                  f'<ellipse cx="{kx:.1f}" cy="{ky:.1f}" rx="{kr * 1.7 + 4:.1f}" ry="{kr + 3:.1f}" fill="none" stroke="#5A3018" stroke-width="1.6" opacity=".45"/>'
                  f'<ellipse cx="{kx - kr * .3:.1f}" cy="{ky - kr * .25:.1f}" rx="{kr * .7:.1f}" ry="{kr * .35:.1f}" fill="#B07846" opacity=".35"/>')
    crack = f'<path d="M{x1 - 34:.1f} {y1 - 3:.1f}l-6-12 5-7-4-9" fill="none" stroke="#3A1A0A" stroke-width="2" stroke-linecap="round" opacity=".55"/>'
    svg = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">
<defs><linearGradient id="w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A3663A"/><stop offset=".45" stop-color="#85502B"/><stop offset="1" stop-color="#6A3B1E"/></linearGradient>
<clipPath id="c"><path d="{body}"/></clipPath></defs>
<path d="{under}" fill="#3A1A0A"/>
<path d="{body}" fill="url(#w)"/>
<g clip-path="url(#c)">
 <g fill="none" stroke="#4E2812" stroke-linecap="round">{''.join(g)}</g>
 {''.join(kn)}
 <path d="{path(pts, 3)}" fill="none" stroke="#C88C55" stroke-width="5" opacity=".38" transform="translate(0 0)"/>
 <path d="{path(pts, -4)}" fill="none" stroke="#2E1406" stroke-width="8" opacity=".28"/>
 {crack}
</g>
<path d="{body}" fill="none" stroke="#3A1A0A" stroke-width="4.5" stroke-linejoin="round"/>
</svg>'''
    open(out, 'w').write(svg); print(out, W, H)

plank(300, 204, 7, [], 'assets/img/a/plank_meter.svg')   # 작은 판: 별과 겹치는 옹이는 뺀다
plank(560, 405, 11, [(.1, .22, 7), (.88, .8, 6)], 'assets/img/a/plank_end.svg')
