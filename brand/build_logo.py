"""
Builds The Exchange logo files from scratch.

    python3 brand/build_logo.py

Writes SVG files to brand/logo/. The lettering is turned into vector
shapes, so the files look identical on every computer, with no fonts needed.
Typeface: Libre Baskerville (free, SIL Open Font License), a close cousin
of the Baskerville used in the first draft.

Needs: pip install fonttools uharfbuzz
Fonts: brand/fonts/LibreBaskerville-Regular.ttf and -Italic.ttf
"""
from pathlib import Path
import uharfbuzz as hb
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.boundsPen import BoundsPen

HERE = Path(__file__).parent
OUT = HERE / "logo"
FONTS = {
    "roman": HERE / "fonts/LibreBaskerville-Regular.ttf",
    "italic": HERE / "fonts/LibreBaskerville-Italic.ttf",
}

INK = "#1b1916"
IVORY = "#f5f4ee"
GOLD = "#9c7f45"

# ------------------------------------------------------------------ type
_cache = {}


def _font(key):
    if key not in _cache:
        data = FONTS[key].read_bytes()
        hbf = hb.Font(hb.Face(data))
        tt = TTFont(FONTS[key])
        _cache[key] = (hbf, tt, tt.getGlyphSet(), tt["head"].unitsPerEm)
    return _cache[key]


def text(key, s, cap_height, tracking=0.0):
    """Lettering as one SVG path. Baseline at y=0, left side bearing kept.
    cap_height: height of capitals in px. tracking: extra space in em.
    Returns (d, (xmin, ymin, xmax, ymax)) with y pointing down."""
    hbf, tt, gs, upm = _font(key)
    size = cap_height / (tt["OS/2"].sCapHeight / upm)
    k = size / upm
    buf = hb.Buffer()
    buf.add_str(s)
    buf.guess_segment_properties()
    hb.shape(hbf, buf, {"kern": True, "liga": False})
    pen, bounds = SVGPathPen(gs), BoundsPen(gs)
    x = 0.0
    for info, pos in zip(buf.glyph_infos, buf.glyph_positions):
        name = tt.getGlyphName(info.codepoint)
        m = (k, 0, 0, -k, x + pos.x_offset * k, -pos.y_offset * k)
        gs[name].draw(TransformPen(pen, m))
        gs[name].draw(TransformPen(bounds, m))
        x += pos.x_advance * k + tracking * size
    xmin, ymin, xmax, ymax = bounds.bounds
    return pen.getCommands(), (xmin, ymin, xmax, ymax)


# ------------------------------------------------------------------ temple
def temple(detail=True):
    """The temple mark, drawn on a 120 x 100 grid. Symmetric, with even
    2-unit gaps between every horizontal band.
    detail=False drops the fluting and a step, for favicons."""
    r = lambda x, y, w, h: f"M{x},{y}h{w}v{h}h{-w}z"
    d = []
    # Pediment: outer triangle with the tympanum cut out (even-odd)
    d.append("M2,30L60,3L118,30z " + _inset_triangle((2, 30), (60, 3), (118, 30), side=3.4, base=3.6))
    d.append(r(4, 32, 112, 4))  # cornice
    if detail:
        d.append(r(9, 38, 102, 2.5))  # architrave
    cap_y = 42.5 if detail else 38
    for cx in (24, 48, 72, 96):
        d.append(r(cx - 6.5, cap_y, 13, 3))  # capital
        shaft_top, shaft_bot = cap_y + 3, 79
        if detail:
            # shaft with two flutes cut out
            d.append(r(cx - 4.5, shaft_top, 9, shaft_bot - shaft_top))
            for fx in (cx - 2.1, cx + 0.9):
                d.append(r(fx, shaft_top + 3, 1.2, shaft_bot - shaft_top - 6))
        else:
            d.append(r(cx - 5.5, shaft_top, 11, shaft_bot - shaft_top))
        d.append(r(cx - 6.5, 79, 13, 3))  # base
    steps = [(9, 84, 102), (5, 89, 110), (1, 94, 118)] if detail else [(6, 84, 108), (1, 90, 118)]
    for x, y, w in steps:
        d.append(r(x, y, w, 3 if detail else 4))
    return " ".join(d), (1, 3, 119, 97 if detail else 94)


def _inset_triangle(a, b, c, side, base):
    """Inner triangle whose edges run exactly parallel to the outer one,
    so the roof line has an even weight all the way round."""
    import math

    def offset(p, q, t):
        dx, dy = q[0] - p[0], q[1] - p[1]
        n = math.hypot(dx, dy)
        nx, ny = -dy / n, dx / n  # left normal
        return (p[0] + nx * t, p[1] + ny * t), (q[0] + nx * t, q[1] + ny * t)

    def meet(l1, l2):
        (x1, y1), (x2, y2) = l1
        (x3, y3), (x4, y4) = l2
        den = (x1 - x2) * (y3 - y4) - (y1 - y2) * (x3 - x4)
        t = ((x1 - x3) * (y3 - y4) - (y1 - y3) * (x3 - x4)) / den
        return x1 + t * (x2 - x1), y1 + t * (y2 - y1)

    # With y pointing down, the left normal of a -> b -> c points inside.
    e1, e2, e3 = offset(a, b, side), offset(b, c, side), offset(c, a, base)
    p1, p2, p3 = meet(e3, e1), meet(e1, e2), meet(e2, e3)
    return "M{:.2f},{:.2f}L{:.2f},{:.2f}L{:.2f},{:.2f}z".format(*p1, *p2, *p3)


# ------------------------------------------------------------------ lockups
def svg(w, h, body, title):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w:.2f} {h:.2f}" '
            f'width="{w:.0f}" height="{h:.0f}" role="img" aria-label="{title}">'
            f"<title>{title}</title>{body}</svg>\n")


def path(d, fill, tx=0, ty=0, rule="evenodd"):
    t = f' transform="translate({tx:.2f},{ty:.2f})"' if (tx or ty) else ""
    return f'<path fill="{fill}" fill-rule="{rule}"{t} d="{d}"/>'


PAD = 4  # small safety margin inside every file


def horizontal(ink, accent=None):
    """Temple left, 'The' over 'EXCHANGE' right. Used on posters and slides."""
    icon, (ix0, iy0, ix1, iy1) = temple()
    C = 34  # EXCHANGE cap height
    ex, exb = text("roman", "EXCHANGE", C, tracking=0.12)
    th, thb = text("italic", "The", C * 0.62)
    gap_x = 22
    line_gap = C * 0.34
    # Vertical: centre the two-line block on the temple
    block_h = (thb[3] - thb[1]) + line_gap + C
    top = (iy0 + iy1) / 2 - block_h / 2
    th_base = top - thb[1]
    ex_base = th_base + thb[3] + line_gap + C
    x0 = ix1 + gap_x
    # Italic overhangs left: align its ink edge with the E
    th_x = x0 - exb[0] - thb[0] + 1.2
    ex_x = x0 - exb[0]
    right = max(ex_x + exb[2], th_x + thb[2])
    body = path(icon, ink, PAD - ix0, PAD - iy0)
    body += path(th, accent or ink, th_x + PAD - ix0, th_base + PAD - iy0, "nonzero")
    body += path(ex, ink, ex_x + PAD - ix0, ex_base + PAD - iy0, "nonzero")
    return svg(right - ix0 + 2 * PAD, iy1 - iy0 + 2 * PAD, body, "The Exchange")


def stacked(ink, accent=None):
    """Temple on top, 'The' between two hairlines, 'EXCHANGE' below.
    Follows the composition of the original draft."""
    icon, (ix0, iy0, ix1, iy1) = temple()
    C = 30
    ex, exb = text("roman", "EXCHANGE", C, tracking=0.16)
    th, thb = text("italic", "The", C * 0.78)
    W = max(exb[2] - exb[0], ix1 - ix0)
    cx = W / 2
    y = 0
    body = path(icon, ink, cx - (ix0 + ix1) / 2 + PAD, PAD - iy0)
    y = iy1 - iy0 + 20
    th_base = y - thb[1]
    th_x = cx - (thb[0] + thb[2]) / 2
    body += path(th, ink, th_x + PAD, th_base + PAD, "nonzero")
    # hairlines either side of 'The', at half its x-height
    rule_y = th_base - C * 0.78 * (530 / 770) / 2
    rl, rg = 34, 12
    for sx in (th_x + thb[0] - rg - rl, th_x + thb[2] + rg):
        body += (f'<rect fill="{accent or ink}" x="{sx + PAD:.2f}" y="{rule_y - 0.6 + PAD:.2f}" '
                 f'width="{rl}" height="1.2"/>')
    ex_base = th_base + thb[3] + C * 0.42 + C
    body += path(ex, ink, cx - (exb[0] + exb[2]) / 2 + PAD, ex_base + PAD, "nonzero")
    return svg(W + 2 * PAD, ex_base + 2 * PAD, body, "The Exchange")


def wordmark(ink):
    """'The EXCHANGE' on one line, for website headers and small spaces."""
    C = 30
    ex, exb = text("roman", "EXCHANGE", C, tracking=0.12)
    th, thb = text("italic", "The", C * 0.82)
    gap = C * 0.32
    ex_x = thb[2] + gap - exb[0]
    top = min(thb[1], exb[1])
    body = path(th, ink, PAD - thb[0], PAD - top, "nonzero") + path(ex, ink, ex_x - thb[0] + PAD, PAD - top, "nonzero")
    return svg(ex_x + exb[2] - thb[0] + 2 * PAD, max(thb[3], exb[3]) - top + 2 * PAD, body, "The Exchange")


def mark(ink, detail=True, square=False):
    icon, (x0, y0, x1, y1) = temple(detail)
    w, h = x1 - x0, y1 - y0
    if square:
        s = max(w, h) * 1.18
        return svg(s, s, path(icon, ink, (s - w) / 2 - x0, (s - h) / 2 - y0), "The Exchange")
    return svg(w + 2 * PAD, h + 2 * PAD, path(icon, ink, PAD - x0, PAD - y0), "The Exchange")


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    files = {
        "exchange-horizontal-ink.svg": horizontal(INK),
        "exchange-horizontal-ivory.svg": horizontal(IVORY),
        "exchange-stacked-ink.svg": stacked(INK),
        "exchange-stacked-ivory.svg": stacked(IVORY),
        "exchange-stacked-gold.svg": stacked(INK, GOLD),
        "exchange-wordmark-ink.svg": wordmark(INK),
        "exchange-wordmark-ivory.svg": wordmark(IVORY),
        "exchange-mark-ink.svg": mark(INK),
        "exchange-mark-ivory.svg": mark(IVORY),
        "exchange-favicon.svg": mark(INK, detail=False, square=True),
    }
    for name, s in files.items():
        (OUT / name).write_text(s)
    print("\n".join(files))
