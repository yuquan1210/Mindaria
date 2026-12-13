"""Re-render checker sheet with a font containing the multiplication sign on macOS."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from unittest.mock import patch
from PIL import ImageFont
from scripts.check_sprite_scale import check_assets

output = Path("doc/screenshots/music-practice")
contract = json.loads(Path(__file__).with_name("scale-contract.json").read_text())
font = ImageFont.truetype("/System/Library/Fonts/Supplemental/Arial.ttf", 14)
with TemporaryDirectory() as temp, patch.object(ImageFont, "load_default", return_value=font):
    folder = Path(temp)
    result = check_assets(Path.home() / "Developer/mindraft/dashboard/assets",
                          Path("dashboard/assets").resolve(), contract, folder)
    report = "pixel-world-preflight.txt"
    assert result == 0 and (folder / report).read_bytes() == (output / report).read_bytes()
    sheet = "pixel-world-scale.png"
    (folder / sheet).replace(output / sheet)
