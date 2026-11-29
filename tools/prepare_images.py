"""
Eser fotograflarini web icin hazirlar.

- works/ klasorundeki fotograflarda tuvalin etrafindaki duvari otomatik olarak kirpar
- assets/works/ altina buyuk (detay) ve kucuk (onizleme) surumleri yazar

Kullanim:  python tools/prepare_images.py
Yeni bir eser eklediginizde bu betigi tekrar calistirmaniz yeterli.
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "works"
OUT = ROOT / "assets" / "works"
OUT.mkdir(parents=True, exist_ok=True)

LARGE = 1800   # detay gorunumu icin uzun kenar
SMALL = 900    # salon duvari icin uzun kenar
WALL_BRIGHTNESS = 212
WALL_MAX_SAT = 28


def wall_mask(arr: np.ndarray) -> np.ndarray:
    """Acik renkli, doygunlugu dusuk pikseller = duvar."""
    mx = arr.max(axis=2).astype(int)
    mn = arr.min(axis=2).astype(int)
    return (mn > WALL_BRIGHTNESS) & ((mx - mn) < WALL_MAX_SAT)


def find_canvas(img: Image.Image):
    arr = np.asarray(img.convert("RGB"))
    h, w, _ = arr.shape
    wall = wall_mask(arr)
    col_wall = wall.mean(axis=0)
    row_wall = wall.mean(axis=1)

    def first(seq, limit):
        for i, v in enumerate(seq):
            if v < limit:
                return i
        return 0

    left = first(col_wall, 0.35)
    right = w - first(col_wall[::-1], 0.35)
    top = first(row_wall, 0.35)
    bottom = h - first(row_wall[::-1], 0.35)

    # Tuval kenarlari fotografta hafif egik olabilir; duvar izi kalmasin diye iceri pay birak
    pad_x = int((right - left) * 0.018)
    pad_y = int((bottom - top) * 0.014)
    return (left + pad_x, top + pad_y, right - pad_x, bottom - pad_y)


def save(img: Image.Image, size: int, path: Path):
    im = img.copy()
    im.thumbnail((size, size), Image.LANCZOS)
    im.save(path, "JPEG", quality=86, optimize=True, progressive=True)
    return im.size


# Elle olculmus tuval sinirlari (sol, ust, sag, alt). Burada olmayan yeni
# fotograflar icin otomatik tespit (find_canvas) kullanilir.
MANUAL_BOXES = {
    "joker": (74, 96, 1150, 1600),
    "kahverengi": (86, 30, 1124, 1570),
    "kaplan": (70, 64, 1160, 1566),
    "kirmizi": (88, 84, 1168, 1578),
    "kiz": (8, 66, 1160, 1600),
    "zebra": (86, 46, 1124, 1574),
}


def main():
    for src in sorted(SRC.glob("*.jp*g")):
        img = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
        box = MANUAL_BOXES.get(src.stem) or find_canvas(img)
        canvas = img.crop(box)
        name = src.stem
        lsize = save(canvas, LARGE, OUT / f"{name}.jpg")
        ssize = save(canvas, SMALL, OUT / f"{name}-sm.jpg")
        print(f"{src.name:20s} box={box}  large={lsize} small={ssize}  ratio={lsize[0]/lsize[1]:.3f}")


if __name__ == "__main__":
    main()
