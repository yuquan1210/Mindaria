"""From repository root, use Pillow to export the original transparent sources."""
import json
from pathlib import Path
from PIL import Image

batch = Path(__file__).parent
assets = Path("dashboard/assets")
for key, limits in json.loads((batch / "scale-contract.json").read_text()).items():
    original = Image.open(batch / "source" / (key + ".png")).convert("RGBA")
    box = original.getchannel("A").point(lambda a: 255 if a >= 128 else 0).getbbox()
    art = original.crop(box)
    w, h = [4 * n for n in limits["canvas"]]
    height_limit = {"cello-stand": 140, "floor-harp": 132}.get(key, h)
    art.thumbnail((w, height_limit), Image.Resampling.LANCZOS, reducing_gap=None)
    art.putalpha(art.getchannel("A").point(lambda a: 255 if a >= 112 else 0))
    art = art.crop(art.getbbox())
    out = Image.new("RGBA", (w, h))
    out.paste(art, ((w-art.width)//2, h-art.height), art)
    out.save(assets / (key + ".png"))
    print(key, box, out.getbbox())
