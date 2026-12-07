"""Sharpen a low-res still (news screenshot, old press photo, small logo) with Real-ESRGAN. Stills only: video is too slow.

  python upscale.py in.jpg [more ...] [-o outdir] [--width 1920] [--art]

Writes <name>_up.png. Always upscales 4x with the model, then fits to --width (default 1920; 0 = keep 4x) with lanczos.
--art  uses the anime/illustration model (flat drawings, logos, UI); default is realesrgan-x4plus (photos).
Runs D:/devtools/realesrgan/realesrgan-ncnn-vulkan.exe (official v0.2.5.0 Windows build, BSD-3) on the Intel Iris Xe
through Vulkan: ~10-15 s per image. Do not upscale real people's faces into something they don't look like: if the
4x result invents detail (teeth, eyes, text), use the original.
"""
import argparse, os, subprocess, sys, tempfile
EXE = r'D:\devtools\realesrgan\realesrgan-ncnn-vulkan.exe'
ap = argparse.ArgumentParser()
ap.add_argument('inputs', nargs='+')
ap.add_argument('-o', '--out')
ap.add_argument('--width', type=int, default=1920)
ap.add_argument('--art', action='store_true')
a = ap.parse_args()
if not os.path.exists(EXE): sys.exit('Real-ESRGAN missing: unzip realesrgan-ncnn-vulkan-20220424-windows.zip into D:/devtools/realesrgan')
model = 'realesrgan-x4plus-anime' if a.art else 'realesrgan-x4plus'
for src in a.inputs:
    od = a.out or os.path.dirname(os.path.abspath(src)); os.makedirs(od, exist_ok=True)
    dst = os.path.join(od, os.path.splitext(os.path.basename(src))[0] + '_up.png')
    with tempfile.TemporaryDirectory(dir=r'D:\devtools\tmp') as td:
        raw = os.path.join(td, 'x4.png')
        r = subprocess.run([EXE, '-i', os.path.abspath(src), '-o', raw, '-n', model, '-s', '4', '-f', 'png'],
                           cwd=os.path.dirname(EXE), capture_output=True, text=True)
        if r.returncode or not os.path.exists(raw): sys.exit(f'{src}: Real-ESRGAN failed\n{r.stderr[-800:]}')
        vf = f'scale={a.width}:-2:flags=lanczos' if a.width else 'null'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-vf', vf, dst], check=True)
    print(f'{src} -> {dst}')
