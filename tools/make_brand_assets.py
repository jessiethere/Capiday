"""Build every Capiday brand asset from the official logo (2026-12-04).

Usage: python3 tools/make_brand_assets.py   (needs Pillow + numpy)

Source: docs/brand/capiday-logo-original.png — the logo the product owner
approved as the official brand design (1536x1024, flat warm-paper background):
the Chinese character 日 drawn as a cinnabar frame holding a sun over green
hills (top) and a turning page (bottom), a leaf growing from its top right
corner, the lowercase serif wordmark "capiday" and a small red 日 seal.

Nothing is redrawn or restyled. Every asset is a crop of that picture; the
only processing is technical:
- the flat paper background is taken away where an asset must be transparent
  (edges are un-mixed against the paper colour, so there is no light fringe);
  the paper INSIDE the 日 (behind the sun and the page) stays, because it is
  part of the drawing;
- the app icon is the 日 mark alone (no wordmark, no seal) on the same paper,
  as an opaque square without rounded corners (iOS draws its own shape).

Resolution (an honest note): the mark is 456x442 px in the source. The
1024x1024 App Store icon therefore enlarges it about 1.6x (Lanczos + a light
unsharp mask); that cannot add detail that is not in the source. On the
device the icon is drawn at 180 px or less, i.e. reduced, so it is sharp
there. A vector or larger original from the designer would make the 1024
master crisper; the layout below would stay the same.

Outputs:
- docs/brand/capiday-app-icon-1024.png      icon master (opaque RGB)
- docs/brand/capiday-logo-full.png          full logo on paper (opaque)
- docs/brand/capiday-logo-full-transparent.png
- docs/brand/capiday-mark.png               日 mark, transparent outside
- docs/brand/capiday-wordmark.png           "capiday", transparent
- docs/brand/capiday-seal.png               the small 日 seal, transparent outside
- docs/brand/capiday-icon-preview.png       icon at home-screen sizes, masked (review only)
- Native/App/Assets.xcassets/AppIcon.appiconset/AppIcon-1024.png
- Native/App/Assets.xcassets/LaunchMark.imageset/LaunchMark@2x.png, @3x.png
- Public/icons/apple-touch-icon.png (180, opaque), icon-192.png (rounded, RGBA),
  favicon-32.png (the mark, RGBA)
- Public/brand/capiday-mark.png, capiday-wordmark.png, capiday-logo.png (transparent)
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/brand/capiday-logo-original.png"
BRAND = ROOT / "docs/brand"
APPICON = ROOT / "Native/App/Assets.xcassets/AppIcon.appiconset"
LAUNCH = ROOT / "Native/App/Assets.xcassets/LaunchMark.imageset"
WEB_ICONS = ROOT / "Public/icons"
WEB_BRAND = ROOT / "Public/brand"

PAPER = np.array([252, 246, 239], dtype=float)  # the source's own background (#FCF6EF)
# Measured in the 1536x1024 source (left, top, right, bottom; inclusive → +1).
MARK = (581, 189, 1037, 631)  # 日 frame + leaf
FRAME = (582, 229, 936, 630)  # the cinnabar frame alone
WORDMARK = (429, 660, 1074, 828)
SEAL = (1101, 689, 1149, 748)
FULL = (429, 189, 1149, 828)  # everything
BG_LIKE = 60  # L1 distance from the paper below which a pixel can be background


def load():
    return np.asarray(Image.open(SOURCE).convert("RGB")).astype(float)


def distance(rgb):
    return np.abs(rgb - PAPER).sum(axis=2)


def exterior(rgb, open_inside=None):
    """Background pixels reachable from the edge of the crop (flood fill).
    `open_inside`: boxes (in crop coordinates) where every background-like
    pixel counts as outside (the counters of the wordmark letters)."""
    bgl = distance(rgb) < BG_LIKE
    h, w = bgl.shape
    pad = Image.fromarray(np.pad(bgl, 1, constant_values=True).astype(np.uint8) * 255).copy()  # a copy: floodfill must be able to write
    ImageDraw.floodfill(pad, (0, 0), 128, thresh=0)
    out = np.asarray(pad)[1:-1, 1:-1] == 128
    for (l, t, r, b) in open_inside or []:
        out[t:b, l:r] |= bgl[t:b, l:r]
    return out


def shift(a, dy, dx):
    out = np.zeros_like(a)
    h, w = a.shape[:2]
    out[max(dy, 0):h + min(dy, 0), max(dx, 0):w + min(dx, 0)] = a[max(-dy, 0):h + min(-dy, 0), max(-dx, 0):w + min(-dx, 0)]
    return out


def cut_out(rgb, outside):
    """RGBA with the paper taken away outside the drawing. Pixels next to the
    edge are un-mixed: alpha from how far they are from the paper towards the
    ink beside them, colour with the paper removed."""
    near = outside.copy()
    for dy in (-2, -1, 0, 1, 2):
        for dx in (-2, -1, 0, 1, 2):
            near |= shift(outside, dy, dx)
    solid = ~near
    # Spread the solid ink colour outwards into the edge band.
    ink = np.where(solid[..., None], rgb, 0.0)
    have = solid.astype(float)
    for _ in range(6):
        acc = np.zeros_like(ink)
        cnt = np.zeros_like(have)
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                acc += shift(ink * have[..., None], dy, dx)
                cnt += shift(have, dy, dx)
        grow = (cnt > 0) & (have == 0)
        ink[grow] = acc[grow] / cnt[grow][:, None]
        have = np.where(grow, 1.0, have)
    v = ink - PAPER
    alpha = np.clip(((rgb - PAPER) * v).sum(axis=2) / np.maximum((v * v).sum(axis=2), 1e-6), 0, 1)
    alpha = np.where(solid, 1.0, alpha)
    alpha = np.where(have == 0, 0.0, alpha)  # far outside: nothing
    color = np.where(alpha[..., None] > 0.02, (rgb - (1 - alpha[..., None]) * PAPER) / np.maximum(alpha[..., None], 0.02), rgb)
    color = np.where(alpha[..., None] > 0.02, color, ink)
    rgba = np.dstack([np.clip(color, 0, 255), alpha * 255]).round().astype(np.uint8)
    return Image.fromarray(rgba)


def crop(rgb, box, margin=0):
    l, t, r, b = box
    return rgb[t - margin:b + margin, l - margin:r + margin]


def paper_canvas(size):
    return Image.new("RGB", size, tuple(int(c) for c in PAPER))


def icon_master(src):
    """1024x1024: the 日 mark centred (between the frame's centre and the
    mark's, so the leaf keeps its place without pushing the 日 aside)."""
    size, scale = 1024, 1.65
    fx, fy = (FRAME[0] + FRAME[2]) / 2, (FRAME[1] + FRAME[3]) / 2
    mx, my = (MARK[0] + MARK[2]) / 2, (MARK[1] + MARK[3]) / 2
    cx, cy = (fx + mx) / 2, (fy + my) / 2
    m = 6  # a little paper around the crop for clean resampling
    l, t = MARK[0] - m, MARK[1] - m
    piece = Image.fromarray(crop(src, MARK, m).round().astype(np.uint8))
    w, h = piece.size
    big = piece.resize((round(w * scale), round(h * scale)), Image.LANCZOS)
    big = big.filter(ImageFilter.UnsharpMask(radius=1.6, percent=45, threshold=2))
    canvas = paper_canvas((size, size))
    x = round(size / 2 - (cx - l) * scale)
    y = round(size / 2 - (cy - t) * scale)
    canvas.paste(big, (x, y))  # the crop's own paper edge is the same colour as the canvas
    return canvas


def squircle_mask(size, radius_ratio=0.2237):
    scale = 4
    mask = Image.new("L", (size * scale, size * scale), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, size * scale - 1, size * scale - 1), radius=round(size * scale * radius_ratio), fill=255)
    return mask.resize((size, size), Image.LANCZOS)


def save(img, path, **kw):
    path.parent.mkdir(parents=True, exist_ok=True)
    img.save(path, optimize=True, **kw)
    print(f"{path.relative_to(ROOT)}  {img.size[0]}x{img.size[1]} {img.mode}")


def fit(img, max_side):
    w, h = img.size
    k = max_side / max(w, h)
    return img if k >= 1 else img.resize((round(w * k), round(h * k)), Image.LANCZOS)


def main():
    src = load()

    # --- transparent pieces at the source's own resolution (never enlarged)
    mark_rgb = crop(src, MARK, 4)
    mark = cut_out(mark_rgb, exterior(mark_rgb))
    word_rgb = crop(src, WORDMARK, 4)
    word = cut_out(word_rgb, exterior(word_rgb, [(0, 0, word_rgb.shape[1], word_rgb.shape[0])]))
    seal_rgb = crop(src, SEAL, 4)
    seal = cut_out(seal_rgb, exterior(seal_rgb))
    full_rgb = crop(src, FULL, 24)
    wl, wt = WORDMARK[0] - FULL[0] + 24, WORDMARK[1] - FULL[1] + 24
    full_t = cut_out(full_rgb, exterior(full_rgb, [(wl, wt, wl + WORDMARK[2] - WORDMARK[0], wt + WORDMARK[3] - WORDMARK[1])]))
    full = Image.fromarray(crop(src, FULL, 72).round().astype(np.uint8))

    save(mark, BRAND / "capiday-mark.png")
    save(word, BRAND / "capiday-wordmark.png")
    save(seal, BRAND / "capiday-seal.png")
    save(full_t, BRAND / "capiday-logo-full-transparent.png")
    save(full, BRAND / "capiday-logo-full.png")

    # --- app icon
    icon = icon_master(src)
    save(icon, BRAND / "capiday-app-icon-1024.png")
    save(icon, APPICON / "AppIcon-1024.png")
    save(icon.resize((180, 180), Image.LANCZOS), WEB_ICONS / "apple-touch-icon.png")
    tile = icon.resize((192, 192), Image.LANCZOS).convert("RGBA")
    tile.putalpha(squircle_mask(192))
    save(tile, WEB_ICONS / "icon-192.png")
    save(square(fit(mark, 30), 32), WEB_ICONS / "favicon-32.png")

    # --- launch screen mark (shown at 120 pt wide)
    LAUNCH.mkdir(parents=True, exist_ok=True)
    for k in (2, 3):
        save(fit(mark, 120 * k), LAUNCH / f"LaunchMark@{k}x.png")

    # --- web app copies (sized for up to ~3x of where they are shown)
    save(fit(mark, 360), WEB_BRAND / "capiday-mark.png")
    save(fit(word, 540), WEB_BRAND / "capiday-wordmark.png")
    save(fit(full_t, 720), WEB_BRAND / "capiday-logo.png")

    # --- review sheet: the icon masked as iOS shows it, at home-screen sizes
    sheet = Image.new("RGB", (1180, 300), (236, 232, 226))
    x = 20
    for s in (180, 120, 87, 60, 40, 29):
        tile = icon.resize((s, s), Image.LANCZOS).convert("RGBA")
        tile.putalpha(squircle_mask(s))
        sheet.paste(tile, (x, 150 - s // 2), tile)
        x += s + 40
    big = icon.resize((256, 256), Image.LANCZOS).convert("RGBA")
    big.putalpha(squircle_mask(256))
    sheet.paste(big, (x + 10, 22), big)
    save(sheet, BRAND / "capiday-icon-preview.png")


def square(img, size):
    out = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    out.paste(img, ((size - img.size[0]) // 2, (size - img.size[1]) // 2), img)
    return out


if __name__ == "__main__":
    main()
