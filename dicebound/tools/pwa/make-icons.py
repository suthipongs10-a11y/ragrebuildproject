"""Home-screen icons for the web build (web/), made from the processed app icon. Rerun after app_icon changes:
python3 tools/pwa/make-icons.py"""
from pathlib import Path
from PIL import Image

ROOT = Path(__file__).resolve().parents[2]
src = Image.open(ROOT / 'assets/images/app_icon.webp').convert('RGB')
for size in (180, 192, 512):
    # Nearest keeps the pixel-art edges crisp on downscale from 1024.
    src.resize((size, size), Image.NEAREST if size >= 512 else Image.LANCZOS).save(ROOT / f'web/icon-{size}.png', optimize=True)
