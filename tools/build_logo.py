#!/usr/bin/env python3
"""Build the J. Weil Foodservice logo set (SVG + PNG) from Marcellus and Alex Brush (both SIL OFL).

Usage: python3 tools/build_logo.py
Requires: python3-fonttools, librsvg2-bin (rsvg-convert)
Output: assets/brand/
"""
import subprocess
from pathlib import Path

from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "assets/brand"

NAVY = "#1B2F6B"
RED = "#A3323E"
WHITE = "#FFFFFF"
RED_ON_NAVY = "#E05A66"  # lighter red so the shaft still reads on navy



def load_font(file):
    f = TTFont(ROOT / "tools/fonts" / file)
    gs = f.getGlyphSet()
    cap = f["OS/2"].sCapHeight
    if not cap:  # some script fonts leave it blank: measure the H instead
        from fontTools.pens.boundsPen import BoundsPen
        bp = BoundsPen(gs)
        gs[f.getBestCmap()[ord("H")]].draw(bp)
        cap = bp.bounds[3]
    return {"gs": gs, "cmap": f.getBestCmap(), "cap": cap}


FONTS = {
    "serif": load_font("Marcellus-Regular.ttf"),    # J. WEIL / FOODSERVICE
    "script": load_font("AlexBrush-Regular.ttf"),   # Pocahontas
}
CAP = FONTS["serif"]["cap"]


def text_path(text, cap_px, x, baseline, tracking=0.0, skew=0.0, font="serif"):
    """Return (svg path d, width in px) for text set at a given cap height.

    tracking: extra space per letter, as a fraction of cap height.
    skew: horizontal slant (0.2 = about 11 degrees), used for the italic "J. WEIL".
    """
    F = FONTS[font]
    gs = F["gs"]
    s = cap_px / F["cap"]
    pen = SVGPathPen(gs)
    cx = 0.0
    names = [F["cmap"][ord(ch)] for ch in text]
    for i, name in enumerate(names):
        tp = TransformPen(pen, (s, 0, s * skew, -s, x + cx, baseline))
        gs[name].draw(tp)
        cx += gs[name].width * s
        if i < len(names) - 1:
            cx += tracking * cap_px
    return pen.getCommands(), cx


J_DESC = 457  # Marcellus "J" descends 457 units below the baseline


def j_dot(cap_px, x, baseline, skew):
    """'J.' with the J raised so its hook sits on the baseline, like the truck lettering."""
    s = cap_px / CAP
    j_d, j_w = text_path("J", cap_px, x, baseline - J_DESC * s, 0, skew)
    dot_x = x + j_w + 0.02 * cap_px
    d_d, d_w = text_path(".", cap_px, dot_x, baseline, 0, skew)
    return j_d + " " + d_d, dot_x + d_w - x


def text_el(d, ink, weight):
    """Path element; weight adds a matching stroke to thicken the light font."""
    stroke = f' stroke="{ink}" stroke-width="{weight}" stroke-linejoin="round"' if weight else ""
    return f'<path d="{d}" fill="{ink}"{stroke}/>'


def measure(text, cap_px, tracking=0.0, skew=0.0, font="serif"):
    return text_path(text, cap_px, 0, 0, tracking, skew, font)[1]


def chevron(x, y, h, w, t):
    """A '>' shaped fletching feather: height h, depth w, stroke thickness t."""
    return (f"M{x:.1f},{y - h:.1f} L{x + t:.1f},{y - h:.1f} L{x + t + w:.1f},{y:.1f} "
            f"L{x + t:.1f},{y + h:.1f} L{x:.1f},{y + h:.1f} L{x + w:.1f},{y:.1f} Z")


def arrowhead(tip, y, length, half):
    """Swept, barbed arrowhead pointing right."""
    back = tip - length
    notch = back + length * 0.32
    return (f"M{tip:.1f},{y:.1f} "
            f"Q{tip - length * 0.45:.1f},{y - half * 0.35:.1f} {back:.1f},{y - half:.1f} "
            f"L{notch:.1f},{y:.1f} L{back:.1f},{y + half:.1f} "
            f"Q{tip - length * 0.45:.1f},{y + half * 0.35:.1f} {tip:.1f},{y:.1f} Z")


def lockup(ink, shaft, show_city=True, bg=None, pad=40, pocahontas=False):
    """Primary stacked logo: J. WEIL / FOODSERVICE / arrow.

    The arrow carries "BOISE · IDAHO" (show_city) or, with pocahontas=True, the
    "Pocahontas / Foods USA Distributor" script as on the delivery trucks.
    """
    # Sizes, in px, from the truck lettering's proportions
    j_cap, weil_cap, food_cap = 118, 84, 96  # J is 1.32x its cap height once raised
    food_track = 0.06
    food_w = measure("FOODSERVICE", food_cap, food_track)
    width = food_w + pad * 2

    # Line 1: big italic "J." plus smaller italic "WEIL", sharing a baseline
    skew = 0.21
    _, j_w = j_dot(j_cap, 0, 0, skew)
    w_d, w_w = text_path("WEIL", weil_cap, 0, 0, 0.08, skew)
    gap1 = 20
    line1_w = j_w + gap1 + w_w
    x1 = (width - line1_w) / 2
    y1 = pad + j_cap * (1 + J_DESC / CAP)
    j_d, _ = j_dot(j_cap, x1, y1, skew)
    w_d, _ = text_path("WEIL", weil_cap, x1 + j_w + gap1, y1, 0.08, skew)

    # Line 2: FOODSERVICE
    y2 = y1 + 26 + food_cap
    f_d, _ = text_path("FOODSERVICE", food_cap, pad, y2, food_track)

    # Line 3: the arrow, full width of FOODSERVICE
    ya = y2 + 62
    x_start, x_end = pad + 2, pad + food_w - 2
    feathers = []
    fx = x_start
    for color in (ink, shaft, ink):
        feathers.append((chevron(fx, ya, 17, 20, 13), color))
        fx += 21
    head_len, head_half = 74, 21
    shaft_x0 = fx + 4
    shaft_x1 = x_end - head_len * 0.68
    shaft_t = 5.5

    parts = []
    bottom = ya + head_half
    if pocahontas:
        p_cap = 50
        p_w = measure("Pocahontas", p_cap, font="script")
        px0 = (width - p_w) / 2
        p_base = ya + p_cap * 0.32  # shaft runs through the lower half of the script, like the truck
        p_d, _ = text_path("Pocahontas", p_cap, px0, p_base, font="script")
        sub = "Foods USA Distributor"
        s_cap, s_skew = 15, 0.18
        s_w = measure(sub, s_cap, 0.04, s_skew)
        s_base = p_base + 12 + s_cap
        s_d, _ = text_path(sub, s_cap, (width - s_w) / 2, s_base, 0.04, s_skew)
        gap = 10
        parts.append(f'<rect x="{shaft_x0:.1f}" y="{ya - shaft_t / 2:.1f}" width="{px0 - gap - shaft_x0:.1f}" height="{shaft_t}" fill="{shaft}"/>')
        parts.append(f'<rect x="{px0 + p_w + gap:.1f}" y="{ya - shaft_t / 2:.1f}" width="{shaft_x1 - (px0 + p_w + gap):.1f}" height="{shaft_t}" fill="{shaft}"/>')
        parts.append(text_el(p_d, shaft, 1.6))
        parts.append(text_el(s_d, shaft, 0.4))
        bottom = max(bottom, s_base + 4)
    elif show_city:
        city_cap = 21
        city_track = 0.42
        city_w = measure("BOISE · IDAHO", city_cap, city_track)
        cx0 = (width - city_w) / 2
        c_d, _ = text_path("BOISE · IDAHO", city_cap, cx0, ya + city_cap / 2, city_track)
        gap = 22
        parts.append(f'<rect x="{shaft_x0:.1f}" y="{ya - shaft_t / 2:.1f}" width="{cx0 - gap - shaft_x0:.1f}" height="{shaft_t}" fill="{shaft}"/>')
        parts.append(f'<rect x="{cx0 + city_w + gap:.1f}" y="{ya - shaft_t / 2:.1f}" width="{shaft_x1 - (cx0 + city_w + gap):.1f}" height="{shaft_t}" fill="{shaft}"/>')
        parts.append(text_el(c_d, ink, 0.6))
    else:
        parts.append(f'<rect x="{shaft_x0:.1f}" y="{ya - shaft_t / 2:.1f}" width="{shaft_x1 - shaft_x0:.1f}" height="{shaft_t}" fill="{shaft}"/>')
    for d, color in feathers:
        parts.append(f'<path d="{d}" fill="{color}"/>')
    parts.append(f'<path d="{arrowhead(x_end, ya, head_len, head_half)}" fill="{ink}"/>')

    height = bottom + pad
    bg_rect = f'<rect width="100%" height="100%" fill="{bg}"/>' if bg else ""
    body = "\n  ".join([
        text_el(j_d, ink, 3.2),
        text_el(w_d, ink, 3.0),
        text_el(f_d, ink, 3.2),
        *parts,
    ])
    return svg(width, height, bg_rect, body)


def mark(bg, ink, shaft, rounded=True):
    """Square icon: italic J. over an arrow, for favicons and social avatars."""
    size = 512
    skew = 0.21
    j_cap = 190
    _, j_w = j_dot(j_cap, 0, 0, skew)
    x = (size - j_w) / 2 - 22  # nudge left: the slant pushes the visual center right
    y = 330
    j_d, _ = j_dot(j_cap, x, y, skew)
    ya = 400
    x0, x1 = 96, 416
    parts = []
    fx = x0
    for color in (ink, shaft, ink):
        parts.append(f'<path d="{chevron(fx, ya, 20, 22, 14)}" fill="{color}"/>')
        fx += 23
    parts.append(f'<rect x="{fx + 4:.1f}" y="{ya - 4:.1f}" width="{x1 - 60 - fx:.1f}" height="8" fill="{shaft}"/>')
    parts.append(f'<path d="{arrowhead(x1, ya, 84, 24)}" fill="{ink}"/>')
    r = 96 if rounded else 0
    bg_rect = f'<rect width="{size}" height="{size}" rx="{r}" fill="{bg}"/>'
    body = "\n  ".join([text_el(j_d, ink, 6), *parts])
    return svg(size, size, bg_rect, body)


def jw_monogram(j_cap, w_cap, gap, skew, x, baseline):
    """Italic 'JW': tall J with its hook on the baseline, smaller W beside it (like the logo)."""
    s = j_cap / CAP
    j_d, j_w = text_path("J", j_cap, x, baseline - J_DESC * s, 0, skew)
    w_d, w_w = text_path("W", w_cap, x + j_w + gap, baseline, 0, skew)
    return j_d + " " + w_d


def path_bounds(d_builder):
    """Bounds of the glyph outlines drawn by d_builder(pen-transform-free) using fontTools."""
    from fontTools.svgLib.path import parse_path
    from fontTools.pens.boundsPen import BoundsPen
    pen = BoundsPen(None)
    parse_path(d_builder, pen)
    return pen.bounds


def favicon(bg, ink):
    """Small-size icon: a bold italic 'JW' monogram (the arrow can't be read at 16-48 px)."""
    size = 512
    skew = 0.21
    j_cap, w_cap, gap = 236, 196, -6
    weight = 14
    # Draw once at the origin to measure, then center optically in the square
    xmin, ymin, xmax, ymax = path_bounds(jw_monogram(j_cap, w_cap, gap, skew, 0, 0))
    x = (size - (xmax - xmin)) / 2 - xmin
    y = (size - (ymax - ymin)) / 2 - ymin + 6  # sit slightly low: reads as centered
    d = jw_monogram(j_cap, w_cap, gap, skew, x, y)
    bg_rect = f'<rect width="{size}" height="{size}" rx="96" fill="{bg}"/>'
    return svg(size, size, bg_rect, text_el(d, ink, weight))


def svg(w, h, bg_rect, body):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.0f} {h:.0f}" '
            f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="J. Weil Foodservice">\n'
            f'  <title>J. Weil Foodservice</title>\n  {bg_rect}\n  {body}\n</svg>\n')


def png(svg_file, png_file, width=None, height=None):
    cmd = ["rsvg-convert", str(svg_file), "-o", str(png_file)]
    if width:
        cmd += ["-w", str(width)]
    if height:
        cmd += ["-h", str(height)]
    subprocess.run(cmd, check=True)


def main():
    OUT.mkdir(parents=True, exist_ok=True)
    files = {
        "jweil-logo.svg": lockup(NAVY, RED),
        "jweil-logo-no-city.svg": lockup(NAVY, RED, show_city=False),
        "jweil-logo-pocahontas.svg": lockup(NAVY, RED, pocahontas=True),
        "jweil-logo-pocahontas-white.svg": lockup(WHITE, RED_ON_NAVY, pocahontas=True),
        "jweil-logo-pocahontas-on-navy.svg": lockup(WHITE, RED_ON_NAVY, bg=NAVY, pocahontas=True),
        "jweil-logo-navy.svg": lockup(NAVY, NAVY),
        "jweil-logo-white.svg": lockup(WHITE, RED_ON_NAVY),
        "jweil-logo-on-navy.svg": lockup(WHITE, RED_ON_NAVY, bg=NAVY),
        "jweil-mark.svg": mark(NAVY, WHITE, RED_ON_NAVY),
        "jweil-mark-light.svg": mark(WHITE, NAVY, RED),
        "favicon.svg": favicon(NAVY, WHITE),
        "favicon-light.svg": favicon(WHITE, NAVY),
    }
    for name, content in files.items():
        (OUT / name).write_text(content)

    png_dir = OUT / "png"
    png_dir.mkdir(exist_ok=True)
    for name in ("jweil-logo", "jweil-logo-no-city", "jweil-logo-pocahontas", "jweil-logo-pocahontas-white", "jweil-logo-pocahontas-on-navy", "jweil-logo-navy", "jweil-logo-white", "jweil-logo-on-navy"):
        png(OUT / f"{name}.svg", png_dir / f"{name}-2000.png", width=2000)
        png(OUT / f"{name}.svg", png_dir / f"{name}-600.png", width=600)
    png(OUT / "jweil-mark.svg", png_dir / "jweil-mark-512.png", width=512)
    for size in (32, 180, 192, 512):
        png(OUT / "favicon.svg", png_dir / f"favicon-{size}.png", width=size)
    png(OUT / "jweil-mark-light.svg", png_dir / "jweil-mark-light-512.png", width=512)
    # Legacy favicon.ico with 16/32/48 px images, for older browsers
    from PIL import Image
    Image.open(png_dir / "favicon-512.png").save(OUT / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
    print("Wrote", len(files), "SVGs and PNGs to", OUT.relative_to(ROOT))


if __name__ == "__main__":
    main()
