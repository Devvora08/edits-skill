"""Cut the subject out of a photo (rembg), for real people / products placed inside our sets instead of in boxes.

  python cutout.py in.jpg [more.jpg ...] [-o outdir] [--model isnet-general-use] [--sticker 14] [--pad 24] [--max 1600]

Works on people and products (tested: GTA 6 key art, clean in ~4 s). Useless on landscapes, cityscapes and
cartoons (it drops dark clothing, keeps stray lines): look at the result before using it.
Writes <name>_cut.png (transparent, trimmed to the subject plus --pad px) next to the input or in -o.
--sticker N  adds an N px white die-cut border (the ig "sticker" look; drop shadow is CSS, not baked).
--model      isnet-general-use (default, people + objects), u2net_human_seg (people only), u2net (older, fast).
Runs in its own venv on D: (D:/devtools/venvs/rembg, rembg[cpu]); models cache in D:/devtools/u2net, never C:.
Any python can start it: it re-runs itself in that venv. First use of a model downloads it (~170 MB) from rembg's
GitHub releases. Press shots only from official sources (real-topic-media rule); keep the photo credit on screen.
"""
import os, sys
VENV_PY = r'D:\devtools\venvs\rembg\Scripts\python.exe'
os.environ.setdefault('U2NET_HOME', r'D:\devtools\u2net')
try:
    import rembg  # noqa: F401
except ImportError:
    if os.path.normcase(sys.executable) == os.path.normcase(VENV_PY) or not os.path.exists(VENV_PY):
        sys.exit('rembg missing: python -m venv D:/devtools/venvs/rembg && D:/devtools/venvs/rembg/Scripts/python -m pip install "rembg[cpu]"')
    import subprocess
    sys.exit(subprocess.call([VENV_PY, os.path.abspath(__file__), *sys.argv[1:]]))

import argparse
from PIL import Image, ImageFilter
from rembg import new_session, remove

ap = argparse.ArgumentParser()
ap.add_argument('inputs', nargs='+')
ap.add_argument('-o', '--out')
ap.add_argument('--model', default='isnet-general-use')
ap.add_argument('--sticker', type=int, default=0)
ap.add_argument('--pad', type=int, default=24)
ap.add_argument('--max', type=int, default=1600, help='longest side of the result, px')
a = ap.parse_args()
sess = new_session(a.model)
for src in a.inputs:
    im = Image.open(src).convert('RGB')
    cut = remove(im, session=sess, post_process_mask=True)          # RGBA
    al = cut.getchannel('A').point(lambda v: 0 if v < 10 else v)    # drop haze around the edge
    cut.putalpha(al)
    box = al.getbbox()
    if not box: print(f'{src}: no subject found'); continue
    pad = a.pad + a.sticker
    cut = cut.crop(box)
    big = Image.new('RGBA', (cut.width + 2 * pad, cut.height + 2 * pad), (0, 0, 0, 0)); big.paste(cut, (pad, pad)); cut = big
    if a.sticker:   # white die-cut border: grow the alpha with a blur + threshold (smooth, rounded corners)
        grow = cut.getchannel('A').filter(ImageFilter.GaussianBlur(a.sticker * 0.6)).point(lambda v: 255 if v > 6 else 0)
        grow = grow.filter(ImageFilter.GaussianBlur(1.2))
        base = Image.new('RGBA', cut.size, (255, 255, 255, 0)); base.putalpha(grow)
        cut = Image.alpha_composite(base, cut)
    k = a.max / max(cut.size)
    if k < 1: cut = cut.resize((round(cut.width * k), round(cut.height * k)), Image.LANCZOS)
    od = a.out or os.path.dirname(os.path.abspath(src)); os.makedirs(od, exist_ok=True)
    dst = os.path.join(od, os.path.splitext(os.path.basename(src))[0] + '_cut.png')
    cut.save(dst); print(f'{src} -> {dst} ({cut.width}x{cut.height})')
