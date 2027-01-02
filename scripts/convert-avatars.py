#!/usr/bin/env python3
"""Downloads wali generated PNGs ko repo ke avatars/ WebP images me badlo.

Pehle ek baar (sirf pehli baar):
  pip install pillow

Phir repo root se:
  python scripts/convert-avatars.py

Ye script sirf files banata hai — khud koi upload/commit nahi karta.
Files banne ke baad tum khud git add/commit/push karke main par lao.

Padhta hai (Downloads folder se, badalna ho to pehla argument do):
  aditi-001.png ... aditi-025.png   -> avatars/girlfriend/001.webp ... 025.webp
  arjun-001.png ... arjun-005.png   -> avatars/boyfriend/001.webp ... 005.webp
Har image ke saath thumbnail bhi banta hai (thumbs/ folder me, same number):
  full width max 720, thumb width max 240 (chhoti image ko bada nahi karta).

bestfriend (Riya) ke liye girlfriend (Aditi) wali hi files copy hoti hain
001-025 (+ thumbs) — user decision.

Koi file missing ho to uska naam print hota hai, script rukta nahi.
"""
import shutil
import sys
from pathlib import Path

try:
    from PIL import Image
except ImportError:
    print("Pillow nahi mila. Ek baar ye chalao:\n  pip install pillow\nphir dobara chalao:\n  python scripts/convert-avatars.py")
    sys.exit(1)

ROOT = Path(__file__).resolve().parent.parent
DOWNLOADS = Path(sys.argv[1]).expanduser() if len(sys.argv) > 1 else Path.home() / "Downloads"
MAX_WIDTH = 720
THUMB_WIDTH = 240

# (source file naam bina number ke, pehla number, aakhri number, output folder)
JOBS = [
    ("aditi", 1, 25, ROOT / "avatars" / "girlfriend"),
    ("arjun", 1, 5, ROOT / "avatars" / "boyfriend"),
]
BESTFRIEND_NUMBERS = range(1, 26)  # Riya = Aditi wali hi images (user decision)


def resize_to_width(img, max_width):
    if img.width <= max_width:
        return img
    height = max(1, round(img.height * max_width / img.width))
    return img.resize((max_width, height), Image.LANCZOS)


def convert_one(src, out_full, out_thumb):
    with Image.open(src) as im:
        im.load()
        base = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
    out_full.parent.mkdir(parents=True, exist_ok=True)
    out_thumb.parent.mkdir(parents=True, exist_ok=True)
    resize_to_width(base, MAX_WIDTH).save(out_full, "WEBP", quality=82)
    resize_to_width(base, THUMB_WIDTH).save(out_thumb, "WEBP", quality=82)


def main():
    print(f"Downloads folder: {DOWNLOADS}")
    made = 0
    missing = []

    for name, first, last, outdir in JOBS:
        for n in range(first, last + 1):
            src = DOWNLOADS / f"{name}-{n:03d}.png"
            if not src.exists():
                print(f"MISSING {src.name} — Downloads me nahi mili, aage badh raha hoon")
                missing.append(src.name)
                continue
            out_full = outdir / f"{n:03d}.webp"
            out_thumb = outdir / "thumbs" / f"{n:03d}.webp"
            try:
                convert_one(src, out_full, out_thumb)
            except Exception as e:
                print(f"ERROR {src.name} — convert nahi hui ({e}), aage badh raha hoon")
                missing.append(src.name)
                continue
            made += 1
            print(f"OK {src.name} -> {out_full.relative_to(ROOT)} (+ thumb)")

    # bestfriend (Riya) = girlfriend (Aditi) wali hi files copy, thumbs samet.
    copied = 0
    gf_dir = ROOT / "avatars" / "girlfriend"
    bf_dir = ROOT / "avatars" / "bestfriend"
    pairs = [(gf_dir, bf_dir, ""), (gf_dir / "thumbs", bf_dir / "thumbs", "thumbs/")]
    for n in BESTFRIEND_NUMBERS:
        for src_dir, dst_dir, label in pairs:
            src = src_dir / f"{n:03d}.webp"
            if not src.exists():
                print(f"MISSING avatars/girlfriend/{label}{n:03d}.webp — bestfriend copy nahi hui")
                continue
            dst_dir.mkdir(parents=True, exist_ok=True)
            shutil.copy2(src, dst_dir / src.name)
            copied += 1
            print(f"COPY avatars/girlfriend/{label}{n:03d}.webp -> avatars/bestfriend/{label}{n:03d}.webp")

    print(f"\nHo gaya: {made} images bani (full + thumb), bestfriend me {copied} files copy hui, missing/error: {len(missing)}")
    if missing:
        print("Missing files: " + ", ".join(missing))
    print("Note: script ne sirf files banayi hain — upload/commit khud nahi kiya.")


if __name__ == "__main__":
    main()
