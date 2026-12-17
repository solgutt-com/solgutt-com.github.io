"""
build_certificates.py — hang the certificates in Certificates/ on the wall at certificates.html.

Usage:
  python3 build_certificates.py

For every PDF in Certificates/ it makes a picture of the certificate (Certificates/frames/<name>.jpg),
trimming the thin grey edge Coursera puts round its course certificates so it sits cleanly in the mat.
A PDF that isn't on the wall yet gets a new frame at the front, titled with its file name: change the
title, school and date with the page editor (Edit page) or in certificates.html.
The PDFs stay on this Mac (.gitignore keeps them off the site); only the pictures are published.
Uses macOS's built-in `sips`, so it runs on the Mac only. The editor runs it before every Publish.
"""

import os, re, html, struct, subprocess, tempfile

ROOT    = os.path.dirname(os.path.abspath(__file__))
SOURCE  = os.path.join(ROOT, "Certificates")
FRAMES  = os.path.join(SOURCE, "frames")
PAGE    = os.path.join(ROOT, "certificates.html")
MARKER  = "<!-- New certificates are hung here by build_certificates.py -->"
WIDTH   = 1200


def sips(*args):
    subprocess.run(["sips", *args], check=True, capture_output=True, timeout=120)


def grey_edge(bmp_path):
    """How many pixels of grey border run in from the left edge, halfway down (0 if none)."""
    with open(bmp_path, "rb") as f:
        d = f.read()
    off = struct.unpack_from("<I", d, 10)[0]
    w, h = struct.unpack_from("<ii", d, 18)
    bp = struct.unpack_from("<H", d, 28)[0] // 8
    stride = (w * bp + 3) // 4 * 4
    y = abs(h) // 2
    row = off + (y if h < 0 else abs(h) - 1 - y) * stride
    def px(x):
        b, g, r = d[row + x * bp: row + x * bp + 3]
        return r, g, b
    x = 0
    while x < w // 10 and all(90 < c < 175 for c in px(x)) and max(px(x)) - min(px(x)) < 12:
        x += 1
    return x, w, abs(h)


def render(pdf, jpg):
    with tempfile.TemporaryDirectory() as tmp:
        png = os.path.join(tmp, "page.png")
        bmp = os.path.join(tmp, "page.bmp")
        sips("-s", "format", "png", "-Z", str(WIDTH), pdf, "--out", png)
        sips("-s", "format", "bmp", png, "--out", bmp)
        edge, w, h = grey_edge(bmp)
        if edge:
            cut = edge + 3
            sips("-c", str(h - 2 * cut), str(w - 2 * cut), png)
        sips("-s", "format", "jpeg", "-s", "formatOptions", "80", png, "--out", jpg)


def frame_block(stem):
    """The markup for one framed certificate; build_certificates only writes it once, for new PDFs."""
    img = "Certificates/frames/" + stem + ".jpg"
    q = lambda s: html.escape(s, quote=True)
    return f"""<figure class="cert" data-pdf="{q(stem)}.pdf">
            <span class="cert-frame" tabindex="0">
              <span class="cert-mat"><img src="{q(img)}" alt="Certificate: {q(stem)}" loading="lazy" decoding="async"></span>
            </span>
            <figcaption class="cert-label">
              <span class="cert-title">{html.escape(stem)}</span>
              <span class="cert-meta">School · Date</span>
            </figcaption>
          </figure>"""


def build():
    if not os.path.isdir(SOURCE):
        return 0
    os.makedirs(FRAMES, exist_ok=True)
    pdfs = sorted(f for f in os.listdir(SOURCE) if f.lower().endswith(".pdf"))
    for f in pdfs:
        pdf = os.path.join(SOURCE, f)
        jpg = os.path.join(FRAMES, os.path.splitext(f)[0] + ".jpg")
        if not os.path.exists(jpg) or os.path.getmtime(jpg) < os.path.getmtime(pdf):
            render(pdf, jpg)
    if not os.path.exists(PAGE):
        return 0
    with open(PAGE, encoding="utf-8") as fh:
        page = fh.read()
    hung = set(html.unescape(m) for m in re.findall(r'data-pdf="([^"]*)"', page))
    new = [os.path.splitext(f)[0] for f in pdfs if f not in hung]
    if new and MARKER in page:
        blocks = "".join("\n          " + frame_block(stem) for stem in new)
        page = page.replace(MARKER, MARKER + blocks, 1)
        with open(PAGE, "w", encoding="utf-8") as fh:
            fh.write(page)
    return len(new)


if __name__ == "__main__":
    added = build()
    print(f"Certificates ready. {added} new frame(s) hung on certificates.html." if added else "Certificates ready.")
