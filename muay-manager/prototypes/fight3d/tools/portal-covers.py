# The three cover pictures a games portal asks for (CrazyGames: landscape 1920x1080, portrait 800x1200, square 800x800;
# docs/CRAZYGAMES.md): the title painting with the game's logo and nothing else on it (no border, no "play now").
# Made from the full-size art the owner drew (not kept in the repo: assets/ui has the small copies).
# usage: python3 -I tools/portal-covers.py <folder with logo.png, title-landscape.jpg, title-portrait.jpg> <out folder>
import sys, os
from PIL import Image, ImageFilter
src, out = sys.argv[1], sys.argv[2]; os.makedirs(out, exist_ok=True)
logo = Image.open(os.path.join(src, 'logo.png')).convert('RGBA'); logo = logo.crop(logo.getbbox())
def cover(name, art, W, H, focus, logo_w, logo_y, zoom=1):  # zoom > 1 crops the painted gold lines at the painting's edges (a cover has no border)
    im = Image.open(os.path.join(src, art)).convert('RGB')
    s = max(W / im.width, H / im.height) * zoom; im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS)
    x = round((im.width - W) * focus[0]); y = round((im.height - H) * focus[1]); im = im.crop((x, y, x + W, y + H)).convert('RGBA')
    lg = logo.resize((logo_w, round(logo.height * logo_w / logo.width)), Image.LANCZOS)
    # a soft dark glow under the logo so it reads on any part of the painting
    pad = 60; glow = Image.new('RGBA', (lg.width + pad * 2, lg.height + pad * 2), (0, 0, 0, 0)); sh = Image.new('RGBA', lg.size, (0, 0, 0, 255)); sh.putalpha(lg.getchannel('A'))
    glow.paste(sh, (pad, pad), sh); glow = glow.filter(ImageFilter.GaussianBlur(22))
    lx, ly = (W - lg.width) // 2, round(H * logo_y - lg.height / 2)
    im.alpha_composite(glow, (lx - pad, ly - pad)); im.alpha_composite(glow, (lx - pad, ly - pad)); im.alpha_composite(lg, (lx, ly))
    im.convert('RGB').save(os.path.join(out, name), quality=93); print(name, (W, H))
cover('cover-landscape-1920x1080.jpg', 'title-landscape.jpg', 1920, 1080, (.5, .55), 1180, .80)
cover('cover-portrait-800x1200.jpg', 'title-portrait.jpg', 800, 1200, (.5, .5), 700, .16)
cover('cover-square-800x800.jpg', 'title-landscape.jpg', 800, 800, (.6, .55), 700, .82, 1.18)
