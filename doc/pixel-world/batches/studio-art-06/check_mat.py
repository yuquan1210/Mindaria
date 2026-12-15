"""Check the exported motif against the approved mat geometry from d657390."""
from pathlib import Path
from PIL import Image

path = "dashboard/assets/stretching-mat.png"
previous = Image.open(Path("doc/screenshots/studio-art-06/review-5/stretching-mat.png"))
current = Image.open(path)
assert current.size == previous.size == (168, 96)
assert current.getbbox() == previous.getbbox()
foam = (82, 147, 138, 255)
ink = (32, 90, 83, 255)
for y in range(current.height):
    for x in range(current.width):
        pixel = current.getpixel((x, y))
        if not (78 <= x < 102 and 52 <= y < 91):
            assert pixel == previous.getpixel((x, y)), (x, y)
        if 42 <= x < 138 and 52 <= y < 91:
            assert pixel in (foam, ink), (x, y)
            assert pixel == current.getpixel((179-x, y)), (x, y)
            if pixel == ink:
                assert 80 <= x < 100 and 63 <= y < 79, (x, y)
count = sum(
    current.getpixel((x, y)) == ink for y in range(63, 79) for x in range(80, 100)
)
assert 100 <= count <= 140, count
print(f"PASS: {count} leaf pixels, uniform surrounding foam, unchanged outer pixels")
