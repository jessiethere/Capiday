"""Capiday Originals · Round 11: the missing art, made here (original Capiday work).

usage: python make_assets.py <repo> <out dir> [--scale 2]

Makes, as transparent PNG at `scale` × their size on a 1080-wide page:
  stamp-kaipu.png              the 「开铺」 seal (白文: the characters left in the paper
                               colour, cut out of cinnabar ink), for 复古印章纸
  spring-bl / spring-tr.png    blossoms (bottom-left cluster, top-right sprig)
  summer-bl / summer-tr.png    a fern sprig
  autumn-bl / autumn-tr.png    fallen leaves
  winter-bottom / winter-top   snow banks and soft snow (two page-wide strips)
  paper-fibre.png              a tileable, very light paper fibre (256 px)

Everything is painted by this script (numpy + Pillow): no downloaded images or
brushes. The seal's two characters are set in Ma Shan Zheng (LD-chinese.ttf,
SIL Open Font License 1.1, bundled with the app) and then inked by hand-made
texture: the OFL allows using the font in artwork.
"""
import math
import os
import random
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

REPO, OUT = sys.argv[1], sys.argv[2]
SCALE = float(sys.argv[sys.argv.index("--scale") + 1]) if "--scale" in sys.argv else 2.0
os.makedirs(OUT, exist_ok=True)
FONTS = os.path.join(REPO, "Packages/LittleDaysCore/Sources/LittleDaysCore/Resources/Fonts")

# Brand colours only (Public/tokens.css) and quiet tints of them.
CINNABAR = (184, 62, 33)
PAPER = (252, 246, 239)


def hexrgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))


# ---------------------------------------------------------------- noise
def value_noise(h, w, cell, rng):
    gh, gw = max(2, int(h / cell) + 2), max(2, int(w / cell) + 2)
    g = Image.fromarray((rng.random((gh, gw)) * 255).astype(np.uint8), "L")
    return np.asarray(g.resize((w, h), Image.BICUBIC), dtype=np.float32) / 255.0


def fbm(h, w, rng, cells=(160, 60, 22, 8), weights=(0.45, 0.3, 0.17, 0.08)):
    n = np.zeros((h, w), np.float32)
    for c, k in zip(cells, weights):
        n += value_noise(h, w, c * SCALE / 2, rng) * k
    return (n - n.min()) / max(1e-6, n.max() - n.min())


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8), "L")
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), dtype=np.float32) / 255.0


# ---------------------------------------------------------------- watercolour
class Sheet:
    """A transparent sheet painted with transparent glazes (premultiplied over)."""

    def __init__(self, w, h, seed):
        self.w, self.h = int(w * SCALE), int(h * SCALE)
        self.rgb = np.zeros((self.h, self.w, 3), np.float32)
        self.a = np.zeros((self.h, self.w), np.float32)
        self.rng = np.random.default_rng(seed)
        self.rnd = random.Random(seed)
        # one granulation field for the sheet (pigment settling in the paper's tooth)
        self.grain = value_noise(self.h, self.w, 2.2 * SCALE / 2, self.rng) * 0.6 + value_noise(self.h, self.w, 6 * SCALE / 2, self.rng) * 0.4

    def mask(self, draw_fn):
        im = Image.new("L", (self.w, self.h), 0)
        draw_fn(ImageDraw.Draw(im), SCALE)
        return np.asarray(im, dtype=np.float32) / 255.0

    def wash(self, m, colour, opacity=0.62, edge=0.55, wobble=1.0, bloom=0.22, colour2=None, soft=0.0):
        """One watercolour wash over mask m (0..1): ragged edge, a darker rim where the
        pigment dried, uneven density inside (blooms), granulation."""
        if m.max() <= 0:
            return
        r = 2.2 * SCALE * wobble
        # ragged edge: blur, then threshold against noise
        n = value_noise(self.h, self.w, 5 * SCALE, self.rng)
        mb = blur(m, r)
        shape = np.clip((mb - 0.5 + (n - 0.5) * 0.38 * wobble) * 6 + 0.5, 0, 1)
        if soft:
            shape = np.maximum(shape * (1 - soft), blur(shape, soft * 10 * SCALE))
        inner = blur(shape, 3.2 * SCALE)
        rim = np.clip(shape - inner, 0, 1) * 2.2  # pigment pooled at the edge
        body = fbm(self.h, self.w, self.rng)
        dens = 0.68 + (body - 0.5) * bloom * 2 + rim * edge
        dens *= 0.86 + self.grain * 0.22
        alpha = np.clip(shape * dens * opacity, 0, 1)
        c1 = np.array(colour, np.float32) / 255
        if colour2 is not None:
            c2 = np.array(colour2, np.float32) / 255
            mix = fbm(self.h, self.w, self.rng, cells=(90, 40), weights=(0.6, 0.4))[..., None]
            col = c1 * (1 - mix) + c2 * mix
        else:
            col = np.broadcast_to(c1, (self.h, self.w, 3))
        # glaze: darker where it overlaps (multiply-ish), transparent elsewhere
        under = np.where(self.a[..., None] > 0, self.rgb / np.maximum(self.a[..., None], 1e-4), 1)
        glazed = col * (0.55 + 0.45 * under) * self.a[..., None] + col * (1 - self.a[..., None])
        out_a = alpha + self.a * (1 - alpha)
        self.rgb = glazed * alpha[..., None] + self.rgb * (1 - alpha[..., None])
        self.a = out_a

    def line(self, pts, width, colour, opacity=0.75):
        """A thin painted stroke (stems, veins), slightly uneven."""
        def d(dr, s):
            for (x0, y0), (x1, y1) in zip(pts, pts[1:]):
                dr.line([(x0 * s, y0 * s), (x1 * s, y1 * s)], fill=255, width=max(1, int(width * s)))
                dr.ellipse([x1 * s - width * s / 2, y1 * s - width * s / 2, x1 * s + width * s / 2, y1 * s + width * s / 2], fill=255)
        self.wash(self.mask(d), colour, opacity, edge=0.25, wobble=0.35, bloom=0.12)

    def save(self, name, crop=True):
        a = np.clip(self.a, 0, 1)
        rgb = np.clip(self.rgb / np.maximum(a[..., None], 1e-4), 0, 1)
        img = Image.fromarray(np.dstack([rgb * 255, a * 255]).astype(np.uint8), "RGBA")
        path = os.path.join(OUT, name)
        img.save(path, optimize=True)
        return img


def petal_poly(cx, cy, ang, length, width, k=18):
    pts = []
    for i in range(k + 1):
        t = i / k
        w = math.sin(math.pi * t) ** 0.8 * width * (1 - 0.25 * t)
        pts.append((t * length, -w))
    for i in range(k, -1, -1):
        t = i / k
        w = math.sin(math.pi * t) ** 0.8 * width * (1 - 0.25 * t)
        pts.append((t * length, w))
    ca, sa = math.cos(ang), math.sin(ang)
    return [(cx + x * ca - y * sa, cy + x * sa + y * ca) for x, y in pts]


def leaf_poly(x, y, length, ang, width=0.36, tip=1.0, k=24):
    pts = []
    for i in range(k + 1):
        t = i / k
        w = math.sin(math.pi * t ** 0.85) * length * width * (1 - 0.15 * t) * (tip if t > 0.5 else 1)
        pts.append((t * length, -w))
    for i in range(k, -1, -1):
        t = i / k
        w = math.sin(math.pi * t ** 0.85) * length * width * (1 - 0.15 * t)
        pts.append((t * length, w))
    ca, sa = math.cos(ang), math.sin(ang)
    return [(x + px * ca - py * sa, y + px * sa + py * ca) for px, py in pts]


def poly_mask(sheet, polys):
    def d(dr, s):
        for p in polys:
            dr.polygon([(x * s, y * s) for x, y in p], fill=255)
    return sheet.mask(d)


def dot_mask(sheet, dots):
    def d(dr, s):
        for x, y, r in dots:
            dr.ellipse([(x - r) * s, (y - r) * s, (x + r) * s, (y + r) * s], fill=255)
    return sheet.mask(d)


# ---------------------------------------------------------------- spring
BLUSH, PEACH, OCHRE = hexrgb("#E7B4AA"), hexrgb("#EFCDB4"), hexrgb("#D9AC5C")
SAGE_L, SAGE_M, SAGE_D = hexrgb("#B9C7A8"), hexrgb("#9DB08E"), hexrgb("#7F9370")
STEM = hexrgb("#98A985")


def blossom(sh, cx, cy, r, colour, rot=0.0, seed=0, opacity=0.5):
    rnd = random.Random(seed)
    polys = [petal_poly(cx, cy, rot + k * 2 * math.pi / 5 + rnd.uniform(-0.12, 0.12), r * rnd.uniform(0.95, 1.12), r * 0.5) for k in range(5)]
    # each petal its own wash, so overlaps read as glazes
    for p in polys:
        sh.wash(poly_mask(sh, [p]), colour, opacity=opacity, edge=0.6, wobble=0.8, bloom=0.3, colour2=tuple(min(255, c + 12) for c in colour))
    sh.wash(dot_mask(sh, [(cx, cy, r * 0.26)]), OCHRE, opacity=0.75, edge=0.4, wobble=0.5)
    # a few stamens: tiny dots
    sh.wash(dot_mask(sh, [(cx + math.cos(a) * r * 0.36, cy + math.sin(a) * r * 0.36, r * 0.05) for a in [rnd.uniform(0, 6.28) for _ in range(6)]]), hexrgb("#B98A47"), opacity=0.7, wobble=0.2)


def spring_bl():
    W, H = 250, 320
    sh = Sheet(W, H, 11)
    # stems from the paper's bottom edge to each flower
    heads = [(84, 120, 30, BLUSH, 0.3), (150, 186, 21, PEACH, 1.0), (46, 196, 19, PEACH, 0.6), (196, 250, 14, BLUSH, 0.2)]
    for i, (x, y, r, c, rot) in enumerate(heads):
        base = (x + (-10 if i % 2 else 12), H + 4)
        mid = ((x + base[0]) / 2 + (6 if i % 2 else -6), (y + base[1]) / 2)
        sh.line([(x, y + r * 0.3), mid, base], 3.2, STEM, 0.7)
        # one leaf on each stem
        lx, ly = mid
        sh.wash(poly_mask(sh, [leaf_poly(lx, ly + 10, 40 + r, (-0.75 if i % 2 == 0 else -2.4), 0.34)]), SAGE_L, 0.58, colour2=SAGE_M)
    for i, (x, y, r, c, rot) in enumerate(heads):
        blossom(sh, x, y, r, c, rot, seed=i)
    # small buds
    sh.wash(dot_mask(sh, [(118, 96, 6), (30, 168, 5)]), BLUSH, 0.6)
    return sh.save("spring-bl.png")


def spring_tr():
    W, H = 210, 170
    sh = Sheet(W, H, 12)
    # (Visual QA, Round 11: larger and a little stronger, like the concept's two hanging flowers)
    heads = [(122, 104, 29, BLUSH, 0.5), (56, 62, 20, PEACH, 0.1), (178, 140, 13, PEACH, 0.9)]
    for i, (x, y, r, c, rot) in enumerate(heads):
        top = (x + (8 if i % 2 else -8), -4)
        sh.line([top, (x, y - r * 0.3)], 2.8, STEM, 0.68)
    sh.wash(poly_mask(sh, [leaf_poly(118, 40, 46, 2.3, 0.32), leaf_poly(64, 22, 34, 0.6, 0.32)]), SAGE_L, 0.55, colour2=SAGE_M)
    for i, (x, y, r, c, rot) in enumerate(heads):
        blossom(sh, x, y, r, c, rot, seed=10 + i, opacity=0.6)
    return sh.save("spring-tr.png")


# ---------------------------------------------------------------- summer
def fern(sh, x0, y0, ang, n, step, size, bend=0.035, seed=0):
    pts = []
    a = ang
    x, y = x0, y0
    for k in range(n + 1):
        pts.append((x, y))
        x += math.cos(a) * step
        y += math.sin(a) * step
        a += bend
    sh.line(pts, 3.4, hexrgb("#8A9E7C"), 0.75)
    leaves_a, leaves_b = [], []
    for k in range(1, n):
        px, py = pts[k]
        ln = size * (1 - k / (n + 3)) * (0.9 + 0.2 * random.Random(seed + k).random())
        da = ang + bend * k
        leaves_a.append(leaf_poly(px, py, ln, da - 0.95, 0.27))
        leaves_b.append(leaf_poly(px, py, ln, da + 0.95, 0.27))
    # tip leaf
    tx, ty = pts[-1]
    tip = leaf_poly(tx, ty, size * 0.55, ang + bend * n, 0.3)
    sh.wash(poly_mask(sh, leaves_a[::2] + leaves_b[1::2]), SAGE_M, 0.56, colour2=SAGE_L, bloom=0.3)
    sh.wash(poly_mask(sh, leaves_a[1::2] + leaves_b[::2] + [tip]), SAGE_L, 0.6, colour2=SAGE_M, bloom=0.3)
    # a darker glaze at the base of the leaves (depth)
    sh.wash(poly_mask(sh, leaves_a[:3] + leaves_b[:3]), SAGE_D, 0.18, edge=0.3)


def summer_bl():
    W, H = 300, 330
    sh = Sheet(W, H, 21)
    fern(sh, 34, H + 6, -1.12, 12, 23, 66, bend=0.04, seed=1)
    return sh.save("summer-bl.png")


def summer_tr():
    W, H = 240, 230
    sh = Sheet(W, H, 22)
    fern(sh, W - 26, -6, 2.08, 8, 22, 50, bend=-0.03, seed=3)
    return sh.save("summer-tr.png")


# ---------------------------------------------------------------- autumn
AMBER, RUST, WHEAT, BARK = hexrgb("#D9A77B"), hexrgb("#C98E6A"), hexrgb("#E1BE8C"), hexrgb("#A77F5E")


def fallen_leaf(sh, x, y, length, ang, colour, colour2, seed):
    poly = leaf_poly(x, y, length, ang, 0.42, tip=0.9)
    sh.wash(poly_mask(sh, [poly]), colour, 0.62, edge=0.7, bloom=0.35, colour2=colour2)
    # midrib and a few veins, painted a little darker
    ca, sa = math.cos(ang), math.sin(ang)
    P = lambda t, o: (x + t * length * ca - o * sa, y + t * length * sa + o * ca)
    sh.line([P(-0.12, 0.004 * length), P(0.03, 0)], 2.6, BARK, 0.6)
    sh.line([P(0.03, 0), P(0.78, 0)], 1.4, BARK, 0.38)
    for t in (0.3, 0.5, 0.7):
        w = math.sin(math.pi * t ** 0.85) * length * 0.42 * 0.7
        sh.line([P(t, 0), P(t + 0.12, -w)], 1.0, BARK, 0.24)
        sh.line([P(t, 0), P(t + 0.12, w)], 1.0, BARK, 0.24)


def autumn_bl():
    W, H = 270, 270
    sh = Sheet(W, H, 31)
    fallen_leaf(sh, 74, H - 120, 100, -1.25, WHEAT, AMBER, 1)
    fallen_leaf(sh, 40, H - 64, 96, -0.55, AMBER, RUST, 2)
    fallen_leaf(sh, 132, H - 66, 84, 0.18, RUST, AMBER, 3)  # (Visual QA R11: was cut off by the page edge)
    return sh.save("autumn-bl.png")


def autumn_tr():
    W, H = 270, 200
    sh = Sheet(W, H, 32)
    fallen_leaf(sh, W - 96, 70, 92, 2.45, AMBER, WHEAT, 4)
    fallen_leaf(sh, W - 180, 44, 76, 2.95, WHEAT, AMBER, 5)
    return sh.save("autumn-tr.png")


# ---------------------------------------------------------------- winter
SNOW, SNOW_SH, FLAKE = hexrgb("#E9E8E2"), hexrgb("#C9D3D6"), hexrgb("#C3CFD3")


def winter_bottom():
    W, H = 1080, 300
    sh = Sheet(W, H, 41)
    # two soft snow banks: an uneven top edge (not a drawn ellipse), filled to the
    # bottom, and a light cool shading that fades down from the top edge.
    # (Visual QA, Round 11: hard blue-grey rims read as bowls, not snow.)
    rnd = random.Random(41)
    banks = [(-260, 196, 560), (W - 480, 226, W + 260)]
    for x0, top, x1 in banks:
        cx, half = (x0 + x1) / 2, (x1 - x0) / 2
        ph = [rnd.uniform(0, 6.28) for _ in range(3)]
        def edge(x):
            u = (x - cx) / half
            lift = (1 - u * u) if abs(u) < 1 else 0
            wave = 5 * math.sin(x / 47 + ph[0]) + 3 * math.sin(x / 19 + ph[1]) + 2 * math.sin(x / 9 + ph[2])
            return H + 10 - (H + 10 - top) * lift ** 0.62 + wave * lift
        xs = [x0 + (x1 - x0) * k / 160 for k in range(161)]
        body = [(x, edge(x)) for x in xs] + [(x1, H + 20), (x0, H + 20)]
        m = sh.mask(lambda d, s: d.polygon([(x * s, y * s) for x, y in body], fill=255))
        sh.wash(m, SNOW, 0.9, edge=0.05, wobble=0.5, bloom=0.1, soft=0.25)
        shade = [(x, edge(x) + 2) for x in xs] + [(x, edge(x) + 26) for x in reversed(xs)]
        sm = sh.mask(lambda d, s: d.polygon([(x * s, y * s) for x, y in shade], fill=255))
        sh.wash(blur(sm, 6 * SCALE), SNOW_SH, 0.32, edge=0.05, wobble=0.4, soft=0.8)
    rnd = random.Random(7)
    dots = []
    while len(dots) < 11:
        x, y = rnd.randint(40, W - 40), rnd.randint(30, 150)
        if all((x - a) ** 2 + (y - b) ** 2 > 110 ** 2 for a, b, _ in dots):
            dots.append((x, y, rnd.choice([3, 4, 5, 6])))
    sh.wash(dot_mask(sh, dots), FLAKE, 0.72, edge=0.35, wobble=0.5, soft=0.18)
    return sh.save("winter-bottom.png")


def winter_top():
    W, H = 1080, 190
    sh = Sheet(W, H, 42)
    rnd = random.Random(9)
    dots = []
    while len(dots) < 9:
        x, y = rnd.randint(40, W - 40), rnd.randint(36, 170)
        if all((x - a) ** 2 + (y - b) ** 2 > 120 ** 2 for a, b, _ in dots):
            dots.append((x, y, rnd.choice([3, 4, 5, 7])))
    sh.wash(dot_mask(sh, dots), FLAKE, 0.72, edge=0.35, wobble=0.5, soft=0.18)
    return sh.save("winter-top.png")


# ---------------------------------------------------------------- the 开铺 seal
def stamp():
    """白文 seal: cinnabar block, the two characters left blank, ink pressed unevenly."""
    S = int(260 * SCALE)
    w, h = S, int(S * 1.18)
    rng = np.random.default_rng(51)
    block = Image.new("L", (w, h), 0)
    d = ImageDraw.Draw(block)
    pad = int(S * 0.05)
    d.rounded_rectangle([pad, pad, w - pad, h - pad], radius=int(S * 0.13), fill=255)
    font = ImageFont.truetype(os.path.join(FONTS, "LD-chinese.ttf"), int(S * 0.56))
    glyphs = Image.new("L", (w, h), 0)
    g = ImageDraw.Draw(glyphs)
    for ch, cy in (("开", 0.3), ("铺", 0.7)):
        bb = g.textbbox((0, 0), ch, font=font, anchor="mm")
        g.text((w / 2, h * cy), ch, fill=255, font=font, anchor="mm", stroke_width=int(S * 0.006), stroke_fill=255)
    blk = np.asarray(block, np.float32) / 255
    gl = np.asarray(glyphs, np.float32) / 255
    # the block's edge: worn, slightly uneven
    n = value_noise(h, w, 3.2 * SCALE, rng)
    edge = np.clip((blur(blk, 2.0 * SCALE) - 0.5 + (n - 0.5) * 0.5) * 7 + 0.5, 0, 1)
    gn = value_noise(h, w, 1.4 * SCALE, rng)
    carved = np.clip((blur(gl, 0.9 * SCALE) - 0.5 + (gn - 0.5) * 0.35) * 5 + 0.5, 0, 1)
    ink = edge * (1 - carved)
    # ink density: pressed harder in places, a few specks where it did not take
    dens = 0.8 + (fbm(h, w, rng, cells=(120, 50, 16, 5)) - 0.5) * 0.4
    # wear: small clumps where the ink did not take, more of them near the edge
    near = 1 - blur(blk, 14 * SCALE)
    clump = value_noise(h, w, 2.4 * SCALE, rng) * 0.6 + value_noise(h, w, 9 * SCALE, rng) * 0.4
    dens *= np.where(clump + near * 0.35 > 0.86, 0.25, 1.0)
    alpha = np.clip(ink * dens, 0, 1)
    hue = fbm(h, w, rng, cells=(90, 30), weights=(0.7, 0.3))[..., None]
    c1, c2 = np.array(CINNABAR, np.float32), np.array((196, 78, 44), np.float32)
    rgb = c1 * (1 - hue) + c2 * hue
    img = Image.fromarray(np.dstack([rgb, alpha * 255]).astype(np.uint8), "RGBA")
    img.save(os.path.join(OUT, "stamp-kaipu.png"), optimize=True)
    return img


# ---------------------------------------------------------------- paper fibre
def fibre():
    """256 px, tiles without seams: noise made on a wrapped grid."""
    N = 256
    rng = np.random.default_rng(61)
    acc = np.zeros((N, N), np.float32)
    for cell, k in ((32, 0.08), (8, 0.47), (2, 0.45)):  # (Visual QA R11: the large blotches showed the tile repeating)
        g = rng.random((N // cell, N // cell)).astype(np.float32)
        big = np.kron(g, np.ones((cell, cell), np.float32))
        im = Image.fromarray((big * 255).astype(np.uint8), "L")
        # wrap-around blur: tile 3 × 3, blur, crop the middle
        t = Image.new("L", (N * 3, N * 3))
        for i in range(3):
            for j in range(3):
                t.paste(im, (i * N, j * N))
        t = t.filter(ImageFilter.GaussianBlur(cell * 0.6 + 0.6)).crop((N, N, 2 * N, 2 * N))
        acc += np.asarray(t, np.float32) / 255 * k
    acc = (acc - acc.min()) / (acc.max() - acc.min())
    # a few fine fibres
    fib = Image.new("L", (N * 3, N * 3), 0)
    fd = ImageDraw.Draw(fib)
    rnd = random.Random(5)
    for _ in range(70):
        x, y, a, l = rnd.uniform(N, 2 * N), rnd.uniform(N, 2 * N), rnd.uniform(0, 6.28), rnd.uniform(6, 20)
        for ox in (-N, 0, N):
            for oy in (-N, 0, N):
                fd.line([(x + ox, y + oy), (x + ox + math.cos(a) * l, y + oy + math.sin(a) * l)], fill=255, width=1)
    fib = np.asarray(fib.filter(ImageFilter.GaussianBlur(0.5)).crop((N, N, 2 * N, 2 * N)), np.float32) / 255
    shade = np.clip(0.5 + (acc - 0.5) * 0.9 - fib * 0.25, 0, 1)
    # stored as brown with a small alpha: darker where the fibre is denser
    alpha = np.clip(np.abs(shade - 0.5) * 2, 0, 1) * 13
    tone = np.where(shade[..., None] < 0.5, np.array([110, 92, 70], np.float32), np.array([255, 252, 246], np.float32))
    img = Image.fromarray(np.dstack([np.broadcast_to(tone, (N, N, 3)), alpha]).astype(np.uint8))
    img.save(os.path.join(OUT, "paper-fibre.png"), optimize=True)


if __name__ == "__main__":
    only = sys.argv[sys.argv.index("--only") + 1].split(",") if "--only" in sys.argv else None
    for fn in (stamp, spring_bl, spring_tr, summer_bl, summer_tr, autumn_bl, autumn_tr, winter_bottom, winter_top, fibre):
        if only and fn.__name__ not in only:
            continue
        fn()
        print("made", fn.__name__)
